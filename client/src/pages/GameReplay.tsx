import { useState, useMemo, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import ChessBoard from "@/components/ChessBoard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ArrowLeft, SkipBack, ChevronLeft, ChevronRight, SkipForward, RotateCcw } from "lucide-react";

const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export default function GameReplay() {
  const params = useParams<{ gameCode: string }>();
  const gameCode = params.gameCode || "";
  const [, navigate] = useLocation();
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);

  const gameQuery = trpc.game.getByCode.useQuery({ gameCode }, { enabled: !!gameCode });
  const game = gameQuery.data;

  const movesQuery = trpc.game.getMoves.useQuery(
    { gameId: game?.id || 0 },
    { enabled: !!game?.id }
  );

  const moves = movesQuery.data || [];
  const currentFen = currentMoveIndex >= 0 && currentMoveIndex < moves.length
    ? moves[currentMoveIndex].fen
    : INITIAL_FEN;

  const lastMoveData = currentMoveIndex >= 0 && currentMoveIndex < moves.length
    ? { from: moves[currentMoveIndex].from, to: moves[currentMoveIndex].to }
    : null;

  const goToStart = useCallback(() => setCurrentMoveIndex(-1), []);
  const goBack = useCallback(() => setCurrentMoveIndex(prev => Math.max(-1, prev - 1)), []);
  const goForward = useCallback(() => setCurrentMoveIndex(prev => Math.min(moves.length - 1, prev + 1)), [moves.length]);
  const goToEnd = useCallback(() => setCurrentMoveIndex(moves.length - 1), [moves.length]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") goBack();
    if (e.key === "ArrowRight") goForward();
    if (e.key === "Home") goToStart();
    if (e.key === "End") goToEnd();
  }, [goBack, goForward, goToStart, goToEnd]);

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628] flex items-center justify-center">
        <p className="text-blue-200/50">Loading game...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <nav className="bg-[#0a1628]/80 backdrop-blur-sm border-b border-[#2a4a6a] sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <button onClick={() => navigate("/history")} className="text-blue-200/70 hover:text-amber-300 transition-colors flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> History
          </button>
          <h1 className="text-lg font-bold text-amber-100 flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-amber-400" /> Game Replay
          </h1>
          <div className="w-16" />
        </div>
      </nav>

      <div className="container py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          {/* Game info */}
          <div className="w-full lg:w-64">
            <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a]">
              <CardContent className="p-4 space-y-3">
                <div>
                  <p className="text-blue-200/50 text-xs mb-1">White</p>
                  <p className={`text-sm font-semibold ${game.result === "white" ? "text-amber-300" : "text-amber-100"}`}>
                    {game.whitePlayerName} {game.result === "white" && "👑"}
                  </p>
                </div>
                <div className="text-center text-blue-200/30 text-xs">vs</div>
                <div>
                  <p className="text-blue-200/50 text-xs mb-1">Black</p>
                  <p className={`text-sm font-semibold ${game.result === "black" ? "text-purple-300" : "text-blue-200"}`}>
                    {game.blackPlayerName} {game.result === "black" && "👑"}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#2a4a6a]">
                  <Badge
                    className={`w-full justify-center ${
                      game.result === "white" ? "bg-amber-500/20 text-amber-300 border-amber-500/30" :
                      game.result === "black" ? "bg-purple-500/20 text-purple-300 border-purple-500/30" :
                      "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    }`}
                  >
                    {game.result === "white" ? "White wins" : game.result === "black" ? "Black wins" : "Draw"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Board */}
          <div className="w-full max-w-[min(90vw,560px)]">
            <ChessBoard
              fen={currentFen}
              orientation="w"
              turn={currentFen.split(" ")[1] as "w" | "b"}
              myColor="w"
              legalMoves={[]}
              isCheck={false}
              lastMove={lastMoveData}
              onMove={() => {}}
              disabled={true}
            />

            {/* Navigation controls */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <Button size="sm" variant="outline" className="border-[#2a4a6a] text-blue-200" onClick={goToStart} disabled={currentMoveIndex === -1}>
                <SkipBack className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" className="border-[#2a4a6a] text-blue-200" onClick={goBack} disabled={currentMoveIndex === -1}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-blue-200/50 text-sm px-3 min-w-[80px] text-center">
                {currentMoveIndex + 1} / {moves.length}
              </span>
              <Button size="sm" variant="outline" className="border-[#2a4a6a] text-blue-200" onClick={goForward} disabled={currentMoveIndex >= moves.length - 1}>
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" className="border-[#2a4a6a] text-blue-200" onClick={goToEnd} disabled={currentMoveIndex >= moves.length - 1}>
                <SkipForward className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Move list */}
          <div className="w-full lg:w-72">
            <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a]">
              <CardHeader className="p-3 pb-1">
                <CardTitle className="text-sm text-amber-100">Moves</CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-1">
                <div className="max-h-[400px] overflow-y-auto">
                  {moves.length === 0 ? (
                    <p className="text-blue-200/30 text-xs text-center py-4">Loading moves...</p>
                  ) : (
                    <div className="grid grid-cols-[auto_1fr_1fr] gap-x-2 gap-y-0.5 text-xs">
                      {Array.from({ length: Math.ceil(moves.length / 2) }).map((_, i) => {
                        const whiteIdx = i * 2;
                        const blackIdx = i * 2 + 1;
                        return (
                          <React.Fragment key={i}>
                            <span className="text-blue-200/30 font-mono">{i + 1}.</span>
                            <span
                              className={`font-mono cursor-pointer rounded px-1 ${
                                currentMoveIndex === whiteIdx ? "bg-amber-500/30 text-amber-200" : "text-amber-100 hover:bg-[#2a4a6a]/50"
                              }`}
                              onClick={() => setCurrentMoveIndex(whiteIdx)}
                            >
                              {moves[whiteIdx]?.san}
                            </span>
                            <span
                              className={`font-mono cursor-pointer rounded px-1 ${
                                currentMoveIndex === blackIdx ? "bg-amber-500/30 text-amber-200" : "text-blue-200 hover:bg-[#2a4a6a]/50"
                              }`}
                              onClick={() => blackIdx < moves.length && setCurrentMoveIndex(blackIdx)}
                            >
                              {blackIdx < moves.length ? moves[blackIdx]?.san : ""}
                            </span>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from "react";
