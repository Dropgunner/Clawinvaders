import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useGameSocket } from "@/hooks/useGameSocket";
import ChessBoard from "@/components/ChessBoard";
import { ChessPiece } from "@/components/CrabPieces";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Flag, Handshake, ArrowLeft, Wifi, WifiOff, Crown, Copy, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Sound effects using Web Audio API
function playSound(type: "move" | "capture" | "check" | "castle" | "gameEnd") {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.value = 0.15;

    switch (type) {
      case "move":
        osc.frequency.value = 300;
        osc.type = "sine";
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
        break;
      case "capture":
        osc.frequency.value = 200;
        osc.type = "sawtooth";
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
        break;
      case "check":
        osc.frequency.value = 600;
        osc.type = "square";
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
        break;
      case "castle":
        osc.frequency.value = 400;
        osc.type = "triangle";
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        break;
      case "gameEnd":
        osc.frequency.value = 500;
        osc.type = "sine";
        gain.gain.value = 0.2;
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        break;
    }
  } catch {}
}

// Parse captured pieces from FEN
function getCapturedPieces(fen: string) {
  const initial: Record<string, number> = { P: 8, R: 2, N: 2, B: 2, Q: 1, K: 1, p: 8, r: 2, n: 2, b: 2, q: 1, k: 1 };
  const board = fen.split(" ")[0];
  const current: Record<string, number> = {};
  for (const ch of board) {
    if (/[a-zA-Z]/.test(ch) && ch in initial) {
      current[ch] = (current[ch] || 0) + 1;
    }
  }
  const whiteCaptured: string[] = [];
  const blackCaptured: string[] = [];
  for (const piece of ["q", "r", "b", "n", "p"]) {
    const diff = (initial[piece] || 0) - (current[piece] || 0);
    for (let i = 0; i < diff; i++) whiteCaptured.push(piece);
  }
  for (const piece of ["Q", "R", "B", "N", "P"]) {
    const diff = (initial[piece] || 0) - (current[piece] || 0);
    for (let i = 0; i < diff; i++) blackCaptured.push(piece.toLowerCase());
  }
  return { whiteCaptured, blackCaptured };
}

export default function GamePlay() {
  const params = useParams<{ gameCode: string }>();
  const gameCode = params.gameCode || "";
  const [, navigate] = useLocation();
  const [playerName, setPlayerName] = useState<string>("");
  const [playerId, setPlayerId] = useState<number | null>(null);
  const [myColor, setMyColor] = useState<"w" | "b" | null>(null);
  const [joined, setJoined] = useState(false);
  const [showResignDialog, setShowResignDialog] = useState(false);
  const [moveList, setMoveList] = useState<string[]>([]);
  const moveListRef = useRef<HTMLDivElement>(null);

  const gameQuery = trpc.game.getByCode.useQuery({ gameCode }, { enabled: !!gameCode });
  const joinMutation = trpc.game.join.useMutation();

  const {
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
  } = useGameSocket(gameCode);

  // Determine player color from stored session
  useEffect(() => {
    const stored = sessionStorage.getItem(`game_${gameCode}`);
    if (stored) {
      const data = JSON.parse(stored);
      setPlayerName(data.playerName);
      setPlayerId(data.playerId);
      setMyColor(data.color);
      setJoined(true);
    }
  }, [gameCode]);

  // Join socket when we have player info
  useEffect(() => {
    if (joined && playerId && myColor && connected) {
      joinGame(playerId, myColor);
    }
  }, [joined, playerId, myColor, connected, joinGame]);

  // Track moves
  useEffect(() => {
    if (lastMove) {
      setMoveList(prev => [...prev, lastMove.san]);
      // Play sound
      if (lastMove.isCheckmate || lastMove.isStalemate || lastMove.isDraw) {
        playSound("gameEnd");
      } else if (lastMove.isCheck) {
        playSound("check");
      } else if (lastMove.captured) {
        playSound("capture");
      } else if (lastMove.flags.includes("k") || lastMove.flags.includes("q")) {
        playSound("castle");
      } else {
        playSound("move");
      }
    }
  }, [lastMove]);

  // Auto-scroll move list
  useEffect(() => {
    if (moveListRef.current) {
      moveListRef.current.scrollTop = moveListRef.current.scrollHeight;
    }
  }, [moveList]);

  // Show errors
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  // Handle draw offer
  useEffect(() => {
    if (drawOffer) {
      toast.info(`${drawOffer === "white" ? "White" : "Black"} offers a draw`, {
        duration: 10000,
        action: {
          label: "Accept",
          onClick: acceptDraw,
        },
        cancel: {
          label: "Decline",
          onClick: declineDraw,
        },
      });
    }
  }, [drawOffer, acceptDraw, declineDraw]);

  const handleJoinAsBlack = async () => {
    if (!playerName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      const result = await joinMutation.mutateAsync({ gameCode, playerName: playerName.trim() });
      if (result.player && result.game) {
        setPlayerId(result.player.id);
        setMyColor("b");
        setJoined(true);
        sessionStorage.setItem(`game_${gameCode}`, JSON.stringify({
          playerName: playerName.trim(),
          playerId: result.player.id,
          color: "b",
        }));
        gameQuery.refetch();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to join game");
    }
  };

  const handleMove = useCallback((from: string, to: string, promotion?: string) => {
    makeMove(from, to, promotion);
  }, [makeMove]);

  const game = gameQuery.data;
  const fen = gameState?.fen || game?.fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const turn = gameState?.turn || "w";
  const captured = useMemo(() => getCapturedPieces(fen), [fen]);

  // Waiting for opponent
  if (game && game.status === "waiting" && !joined) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <Card className="bg-[#1a2d4a]/80 border-[#2a4a6a] backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="text-5xl mb-2">🦀</div>
              <CardTitle className="text-2xl text-amber-100">Join Game</CardTitle>
              <p className="text-blue-200/70 text-sm mt-1">
                <span className="font-semibold text-amber-300">{game.whitePlayerName}</span> is waiting for you
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm text-blue-200/70 mb-1">Your Name</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full px-4 py-3 bg-[#0a1628] border border-[#2a4a6a] rounded-lg text-amber-100 placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  onKeyDown={(e) => e.key === "Enter" && handleJoinAsBlack()}
                  maxLength={50}
                />
              </div>
              <Button
                onClick={handleJoinAsBlack}
                disabled={joinMutation.isPending || !playerName.trim()}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3"
              >
                {joinMutation.isPending ? "Joining..." : "Play as Black 🦀"}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/")}
                className="w-full border-[#2a4a6a] text-blue-200 hover:bg-[#1a2d4a]"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Waiting screen for host
  if (game && game.status === "waiting" && joined && myColor === "w") {
    const gameUrl = `${window.location.origin}/play/${gameCode}`;
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <Card className="bg-[#1a2d4a]/80 border-[#2a4a6a] backdrop-blur-sm">
            <CardHeader className="text-center">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-6xl mb-2"
              >
                🦀
              </motion.div>
              <CardTitle className="text-2xl text-amber-100">Waiting for Opponent</CardTitle>
              <p className="text-blue-200/70 text-sm mt-1">Share this link to invite a player</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-[#0a1628] rounded-lg p-3 flex items-center gap-2">
                <code className="text-amber-300 text-xs flex-1 break-all">{gameUrl}</code>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-500/50 text-amber-300 hover:bg-amber-500/20 shrink-0"
                  onClick={() => {
                    navigator.clipboard.writeText(gameUrl);
                    toast.success("Link copied!");
                  }}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2 text-blue-200/50 text-sm">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <Wifi className="w-4 h-4 text-green-400" />
                </motion.div>
                Listening for connections...
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Main game view
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      {/* Header */}
      <div className="bg-[#0a1628]/80 border-b border-[#2a4a6a] px-4 py-2">
        <div className="container flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-blue-200/70 hover:text-amber-300 transition-colors flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <div className="flex items-center gap-2">
            {connected ? (
              <Badge className="bg-green-600/20 text-green-400 border-green-600/30 text-xs"><Wifi className="w-3 h-3 mr-1" /> Live</Badge>
            ) : (
              <Badge className="bg-red-600/20 text-red-400 border-red-600/30 text-xs"><WifiOff className="w-3 h-3 mr-1" /> Offline</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start justify-center">
          {/* Left panel - opponent info */}
          <div className="w-full lg:w-64 space-y-3">
            {/* Opponent (top) */}
            <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a]">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#0a1628] flex items-center justify-center text-lg">🦀</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-amber-100 font-semibold text-sm truncate">
                      {myColor === "w" ? game?.blackPlayerName || "Waiting..." : game?.whitePlayerName || "Host"}
                    </p>
                    <p className="text-blue-200/50 text-xs">
                      {myColor === "w" ? "Black" : "White"}
                      {(myColor === "w" ? blackConnected : whiteConnected) && (
                        <span className="ml-1 text-green-400">● online</span>
                      )}
                    </p>
                  </div>
                  {turn !== myColor && !gameOver && (
                    <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                      <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">Thinking</Badge>
                    </motion.div>
                  )}
                </div>
                {/* Captured pieces by opponent */}
                <div className="flex flex-wrap gap-0.5 mt-2 min-h-[24px]">
                  {(myColor === "w" ? captured.blackCaptured : captured.whiteCaptured).map((p, i) => (
                    <div key={i} className="w-5 h-5">
                      <ChessPiece type={p} color={myColor === "w" ? "w" : "b"} size={20} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Center - Chess Board */}
          <div className="w-full max-w-[min(90vw,560px)]">
            <ChessBoard
              fen={fen}
              orientation={myColor || "w"}
              turn={turn}
              myColor={myColor || "w"}
              legalMoves={gameState?.legalMoves || []}
              isCheck={gameState?.isCheck || false}
              lastMove={lastMove ? { from: lastMove.from, to: lastMove.to } : null}
              onMove={handleMove}
              disabled={!!gameOver || !joined || game?.status !== "active"}
            />

            {/* My info (bottom) */}
            <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a] mt-3">
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-600/30 flex items-center justify-center text-lg">🦀</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-amber-100 font-semibold text-sm truncate">{playerName || "You"}</p>
                    <p className="text-blue-200/50 text-xs">{myColor === "w" ? "White" : "Black"}</p>
                  </div>
                  {turn === myColor && !gameOver && (
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30 text-xs">Your Turn</Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-0.5 mt-2 min-h-[24px]">
                  {(myColor === "w" ? captured.whiteCaptured : captured.blackCaptured).map((p, i) => (
                    <div key={i} className="w-5 h-5">
                      <ChessPiece type={p} color={myColor === "w" ? "b" : "w"} size={20} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right panel - moves and controls */}
          <div className="w-full lg:w-72 space-y-3">
            {/* Game controls */}
            {!gameOver && joined && game?.status === "active" && (
              <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a]">
                <CardContent className="p-3 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-[#2a4a6a] text-blue-200 hover:bg-[#2a4a6a]/50 text-xs"
                    onClick={offerDraw}
                  >
                    <Handshake className="w-3 h-3 mr-1" /> Draw
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 border-red-500/30 text-red-300 hover:bg-red-500/20 text-xs"
                    onClick={() => setShowResignDialog(true)}
                  >
                    <Flag className="w-3 h-3 mr-1" /> Resign
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Move history */}
            <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a]">
              <CardHeader className="p-3 pb-1">
                <CardTitle className="text-sm text-amber-100">Moves</CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-1">
                <div ref={moveListRef} className="max-h-[300px] overflow-y-auto">
                  {moveList.length === 0 ? (
                    <p className="text-blue-200/30 text-xs text-center py-4">No moves yet</p>
                  ) : (
                    <div className="grid grid-cols-[auto_1fr_1fr] gap-x-2 gap-y-0.5 text-xs">
                      {Array.from({ length: Math.ceil(moveList.length / 2) }).map((_, i) => (
                        <React.Fragment key={i}>
                          <span className="text-blue-200/30 font-mono">{i + 1}.</span>
                          <span className="text-amber-100 font-mono">{moveList[i * 2]}</span>
                          <span className="text-blue-200 font-mono">{moveList[i * 2 + 1] || ""}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Game over overlay */}
            <AnimatePresence>
              {gameOver && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full"
                >
                  <Card className="bg-[#1a2d4a] border-amber-500/50">
                    <CardContent className="p-4 text-center">
                      <div className="text-4xl mb-2">
                        {gameOver.result === "draw" ? "🤝" : "👑"}
                      </div>
                      <h3 className="text-xl font-bold text-amber-100 mb-1">
                        {gameOver.result === "draw"
                          ? "Draw!"
                          : gameOver.result === myColor?.replace("w", "white").replace("b", "black")
                            ? "You Win!"
                            : "You Lose!"}
                      </h3>
                      <p className="text-blue-200/70 text-sm mb-3 capitalize">{gameOver.reason}</p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 bg-amber-600 hover:bg-amber-700"
                          onClick={() => navigate("/")}
                        >
                          New Game
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-[#2a4a6a] text-blue-200"
                          onClick={() => navigate("/leaderboard")}
                        >
                          Leaderboard
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Resign confirmation */}
      <AlertDialog open={showResignDialog} onOpenChange={setShowResignDialog}>
        <AlertDialogContent className="bg-[#1a2d4a] border-[#2a4a6a]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-amber-100">Resign Game?</AlertDialogTitle>
            <AlertDialogDescription className="text-blue-200/70">
              Are you sure you want to resign? This will count as a loss.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#2a4a6a] text-blue-200">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => {
                resign();
                setShowResignDialog(false);
              }}
            >
              Resign
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Need React import for Fragment usage
import React from "react";
