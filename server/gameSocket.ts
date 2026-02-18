import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { Chess } from "chess.js";
import {
  getGameByCode,
  updateGameState,
  completeGame,
  recordMove,
  updatePlayerStats,
  calculateElo,
  getPlayerById,
} from "./db";

// In-memory game states for active games
const activeGames = new Map<string, {
  chess: Chess;
  whiteSocket: string | null;
  blackSocket: string | null;
  whitePlayerId: number | null;
  blackPlayerId: number | null;
  moveCount: number;
  lastActivity: number;
}>();

export function setupGameSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
    path: "/api/socket.io",
  });

  // Clean up stale games every 30 minutes
  setInterval(() => {
    const now = Date.now();
    Array.from(activeGames.entries()).forEach(([code, game]) => {
      if (now - game.lastActivity > 30 * 60 * 1000) {
        activeGames.delete(code);
      }
    });
  }, 30 * 60 * 1000);

  io.on("connection", (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on("join-game", async (data: { gameCode: string; playerId: number; color: "w" | "b" }) => {
      const { gameCode, playerId, color } = data;
      socket.join(gameCode);

      let gameState = activeGames.get(gameCode);
      if (!gameState) {
        // Load from DB
        const dbGame = await getGameByCode(gameCode);
        if (!dbGame) {
          socket.emit("error", { message: "Game not found" });
          return;
        }
        const chess = new Chess();
        if (dbGame.fen) chess.load(dbGame.fen);
        gameState = {
          chess,
          whiteSocket: null,
          blackSocket: null,
          whitePlayerId: dbGame.whitePlayerId,
          blackPlayerId: dbGame.blackPlayerId,
          moveCount: dbGame.moveHistory ? (dbGame.moveHistory as string[]).length : 0,
          lastActivity: Date.now(),
        };
        activeGames.set(gameCode, gameState);
      }

      if (color === "w") {
        gameState.whiteSocket = socket.id;
        gameState.whitePlayerId = playerId;
      } else {
        gameState.blackSocket = socket.id;
        gameState.blackPlayerId = playerId;
      }
      gameState.lastActivity = Date.now();

      // Notify room about player joining
      io.to(gameCode).emit("player-joined", {
        color,
        playerId,
        whiteConnected: !!gameState.whiteSocket,
        blackConnected: !!gameState.blackSocket,
      });

      // Send current game state
      socket.emit("game-state", {
        fen: gameState.chess.fen(),
        turn: gameState.chess.turn(),
        isCheck: gameState.chess.isCheck(),
        isCheckmate: gameState.chess.isCheckmate(),
        isStalemate: gameState.chess.isStalemate(),
        isDraw: gameState.chess.isDraw(),
        isGameOver: gameState.chess.isGameOver(),
        moveHistory: gameState.chess.history({ verbose: true }),
        legalMoves: gameState.chess.moves({ verbose: true }),
      });
    });

    socket.on("make-move", async (data: { gameCode: string; from: string; to: string; promotion?: string }) => {
      const { gameCode, from, to, promotion } = data;
      const gameState = activeGames.get(gameCode);
      if (!gameState) {
        socket.emit("error", { message: "Game not found" });
        return;
      }

      // Verify it's the correct player's turn
      const turn = gameState.chess.turn();
      const isWhite = socket.id === gameState.whiteSocket;
      const isBlack = socket.id === gameState.blackSocket;
      if ((turn === "w" && !isWhite) || (turn === "b" && !isBlack)) {
        socket.emit("error", { message: "Not your turn" });
        return;
      }

      try {
        const move = gameState.chess.move({ from, to, promotion: promotion || undefined });
        if (!move) {
          socket.emit("error", { message: "Invalid move" });
          return;
        }

        gameState.moveCount++;
        gameState.lastActivity = Date.now();

        // Record move in DB
        const dbGame = await getGameByCode(gameCode);
        if (dbGame) {
          await recordMove({
            gameId: dbGame.id,
            moveNumber: gameState.moveCount,
            from: move.from,
            to: move.to,
            san: move.san,
            fen: gameState.chess.fen(),
            playerId: turn === "w" ? gameState.whitePlayerId : gameState.blackPlayerId,
            color: turn,
          });

          // Update game state in DB
          const history = gameState.chess.history();
          await updateGameState(gameCode, gameState.chess.fen(), history);
        }

        // Broadcast the move to all players
        const moveData = {
          from: move.from,
          to: move.to,
          san: move.san,
          color: move.color,
          piece: move.piece,
          captured: move.captured,
          flags: move.flags,
          fen: gameState.chess.fen(),
          turn: gameState.chess.turn(),
          isCheck: gameState.chess.isCheck(),
          isCheckmate: gameState.chess.isCheckmate(),
          isStalemate: gameState.chess.isStalemate(),
          isDraw: gameState.chess.isDraw(),
          isGameOver: gameState.chess.isGameOver(),
          moveNumber: gameState.moveCount,
          legalMoves: gameState.chess.moves({ verbose: true }),
        };

        io.to(gameCode).emit("move-made", moveData);

        // Handle game over
        if (gameState.chess.isGameOver()) {
          await handleGameOver(gameCode, gameState, io);
        }
      } catch (err) {
        socket.emit("error", { message: "Invalid move" });
      }
    });

    socket.on("resign", async (data: { gameCode: string }) => {
      const { gameCode } = data;
      const gameState = activeGames.get(gameCode);
      if (!gameState) return;

      const isWhite = socket.id === gameState.whiteSocket;
      const winner = isWhite ? "black" : "white";
      const winnerId = isWhite ? gameState.blackPlayerId : gameState.whitePlayerId;

      await completeGame(gameCode, winner as "white" | "black", winnerId, gameState.chess.pgn());

      // Update ELO
      if (gameState.whitePlayerId && gameState.blackPlayerId) {
        const whitePlayer = await getPlayerById(gameState.whitePlayerId);
        const blackPlayer = await getPlayerById(gameState.blackPlayerId);
        if (whitePlayer && blackPlayer) {
          if (winner === "white") {
            const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "win");
            const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "loss");
            await updatePlayerStats(whitePlayer.id, "win", whiteEloChange);
            await updatePlayerStats(blackPlayer.id, "loss", blackEloChange);
          } else {
            const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "loss");
            const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "win");
            await updatePlayerStats(whitePlayer.id, "loss", whiteEloChange);
            await updatePlayerStats(blackPlayer.id, "win", blackEloChange);
          }
        }
      }

      io.to(gameCode).emit("game-over", {
        result: winner,
        reason: "resignation",
      });

      activeGames.delete(gameCode);
    });

    socket.on("offer-draw", (data: { gameCode: string }) => {
      const { gameCode } = data;
      const gameState = activeGames.get(gameCode);
      if (!gameState) return;
      const isWhite = socket.id === gameState.whiteSocket;
      socket.to(gameCode).emit("draw-offered", { by: isWhite ? "white" : "black" });
    });

    socket.on("accept-draw", async (data: { gameCode: string }) => {
      const { gameCode } = data;
      const gameState = activeGames.get(gameCode);
      if (!gameState) return;

      await completeGame(gameCode, "draw", null, gameState.chess.pgn());

      if (gameState.whitePlayerId && gameState.blackPlayerId) {
        const whitePlayer = await getPlayerById(gameState.whitePlayerId);
        const blackPlayer = await getPlayerById(gameState.blackPlayerId);
        if (whitePlayer && blackPlayer) {
          const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "draw");
          const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "draw");
          await updatePlayerStats(whitePlayer.id, "draw", whiteEloChange);
          await updatePlayerStats(blackPlayer.id, "draw", blackEloChange);
        }
      }

      io.to(gameCode).emit("game-over", { result: "draw", reason: "agreement" });
      activeGames.delete(gameCode);
    });

    socket.on("decline-draw", (data: { gameCode: string }) => {
      socket.to(data.gameCode).emit("draw-declined");
    });

    socket.on("disconnect", () => {
      // Mark player as disconnected in their games
      Array.from(activeGames.entries()).forEach(([code, game]) => {
        if (game.whiteSocket === socket.id) {
          game.whiteSocket = null;
          io.to(code).emit("player-disconnected", { color: "white" });
        }
        if (game.blackSocket === socket.id) {
          game.blackSocket = null;
          io.to(code).emit("player-disconnected", { color: "black" });
        }
      });
    });
  });

  return io;
}

async function handleGameOver(gameCode: string, gameState: any, io: Server) {
  let result: "white" | "black" | "draw";
  let reason: string;
  let winnerId: number | null = null;

  if (gameState.chess.isCheckmate()) {
    // The player who just moved wins
    result = gameState.chess.turn() === "w" ? "black" : "white";
    winnerId = result === "white" ? gameState.whitePlayerId : gameState.blackPlayerId;
    reason = "checkmate";
  } else if (gameState.chess.isStalemate()) {
    result = "draw";
    reason = "stalemate";
  } else if (gameState.chess.isThreefoldRepetition()) {
    result = "draw";
    reason = "threefold repetition";
  } else if (gameState.chess.isInsufficientMaterial()) {
    result = "draw";
    reason = "insufficient material";
  } else {
    result = "draw";
    reason = "50-move rule";
  }

  await completeGame(gameCode, result, winnerId, gameState.chess.pgn());

  // Update ELO
  if (gameState.whitePlayerId && gameState.blackPlayerId) {
    const whitePlayer = await getPlayerById(gameState.whitePlayerId);
    const blackPlayer = await getPlayerById(gameState.blackPlayerId);
    if (whitePlayer && blackPlayer) {
      if (result === "white") {
        const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "win");
        const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "loss");
        await updatePlayerStats(whitePlayer.id, "win", whiteEloChange);
        await updatePlayerStats(blackPlayer.id, "loss", blackEloChange);
      } else if (result === "black") {
        const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "loss");
        const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "win");
        await updatePlayerStats(whitePlayer.id, "loss", whiteEloChange);
        await updatePlayerStats(blackPlayer.id, "win", blackEloChange);
      } else {
        const whiteEloChange = calculateElo(whitePlayer.elo, blackPlayer.elo, "draw");
        const blackEloChange = calculateElo(blackPlayer.elo, whitePlayer.elo, "draw");
        await updatePlayerStats(whitePlayer.id, "draw", whiteEloChange);
        await updatePlayerStats(blackPlayer.id, "draw", blackEloChange);
      }
    }
  }

  io.to(gameCode).emit("game-over", { result, reason });
  activeGames.delete(gameCode);
}
