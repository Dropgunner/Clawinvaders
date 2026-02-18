import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

export interface GameMove {
  from: string;
  to: string;
  san: string;
  color: string;
  piece: string;
  captured?: string;
  flags: string;
}

export interface GameState {
  fen: string;
  turn: "w" | "b";
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  moveHistory: GameMove[];
  legalMoves: Array<{ from: string; to: string; san: string; flags: string }>;
}

export interface MoveResult extends GameState {
  from: string;
  to: string;
  san: string;
  color: string;
  piece: string;
  captured?: string;
  flags: string;
  moveNumber: number;
}

export function useGameSocket(gameCode: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [lastMove, setLastMove] = useState<MoveResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [whiteConnected, setWhiteConnected] = useState(false);
  const [blackConnected, setBlackConnected] = useState(false);
  const [gameOver, setGameOver] = useState<{ result: string; reason: string } | null>(null);
  const [drawOffer, setDrawOffer] = useState<string | null>(null);

  useEffect(() => {
    if (!gameCode) return;

    const socket = io(window.location.origin, {
      path: "/api/socket.io",
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("game-state", (state: GameState) => {
      setGameState(state);
    });

    socket.on("move-made", (move: MoveResult) => {
      setLastMove(move);
      setGameState({
        fen: move.fen,
        turn: move.turn,
        isCheck: move.isCheck,
        isCheckmate: move.isCheckmate,
        isStalemate: move.isStalemate,
        isDraw: move.isDraw,
        isGameOver: move.isGameOver,
        moveHistory: [],
        legalMoves: move.legalMoves,
      });
    });

    socket.on("player-joined", (data: { whiteConnected: boolean; blackConnected: boolean }) => {
      setWhiteConnected(data.whiteConnected);
      setBlackConnected(data.blackConnected);
    });

    socket.on("player-disconnected", (data: { color: string }) => {
      if (data.color === "white") setWhiteConnected(false);
      if (data.color === "black") setBlackConnected(false);
    });

    socket.on("game-over", (data: { result: string; reason: string }) => {
      setGameOver(data);
    });

    socket.on("draw-offered", (data: { by: string }) => {
      setDrawOffer(data.by);
    });

    socket.on("draw-declined", () => {
      setDrawOffer(null);
    });

    socket.on("error", (data: { message: string }) => {
      setError(data.message);
      setTimeout(() => setError(null), 3000);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [gameCode]);

  const joinGame = useCallback((playerId: number, color: "w" | "b") => {
    socketRef.current?.emit("join-game", { gameCode, playerId, color });
  }, [gameCode]);

  const makeMove = useCallback((from: string, to: string, promotion?: string) => {
    socketRef.current?.emit("make-move", { gameCode, from, to, promotion });
  }, [gameCode]);

  const resign = useCallback(() => {
    socketRef.current?.emit("resign", { gameCode });
  }, [gameCode]);

  const offerDraw = useCallback(() => {
    socketRef.current?.emit("offer-draw", { gameCode });
  }, [gameCode]);

  const acceptDraw = useCallback(() => {
    socketRef.current?.emit("accept-draw", { gameCode });
    setDrawOffer(null);
  }, [gameCode]);

  const declineDraw = useCallback(() => {
    socketRef.current?.emit("decline-draw", { gameCode });
    setDrawOffer(null);
  }, [gameCode]);

  return {
    connected,
    gameState,
    lastMove,
    error,
    whiteConnected,
    blackConnected,
    gameOver,
    drawOffer,
    joinGame,
    makeMove,
    resign,
    offerDraw,
    acceptDraw,
    declineDraw,
  };
}
