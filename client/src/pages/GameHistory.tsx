import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Clock, ArrowLeft, Play, Swords } from "lucide-react";

export default function GameHistory() {
  const [, navigate] = useLocation();
  const recentGamesQuery = trpc.game.recent.useQuery({ limit: 50 });

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      <nav className="bg-[#0a1628]/80 backdrop-blur-sm border-b border-[#2a4a6a] sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-blue-200/70 hover:text-amber-300 transition-colors flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <h1 className="text-lg font-bold text-amber-100 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" /> Game History
          </h1>
          <div className="w-16" />
        </div>
      </nav>

      <div className="container py-8 max-w-3xl mx-auto">
        <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a]">
          <CardHeader>
            <CardTitle className="text-amber-100">Completed Games</CardTitle>
          </CardHeader>
          <CardContent>
            {recentGamesQuery.data && recentGamesQuery.data.length > 0 ? (
              <div className="space-y-2">
                {recentGamesQuery.data.map((game, i) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center justify-between p-4 bg-[#0a1628]/50 rounded-lg hover:bg-[#0a1628]/80 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <Swords className="w-5 h-5 text-amber-400/50 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm font-medium ${game.result === "white" ? "text-amber-300" : "text-amber-100"}`}>
                            {game.whitePlayerName}
                          </span>
                          <span className="text-blue-200/30 text-xs">vs</span>
                          <span className={`text-sm font-medium ${game.result === "black" ? "text-purple-300" : "text-blue-200"}`}>
                            {game.blackPlayerName}
                          </span>
                        </div>
                        <p className="text-blue-200/30 text-xs mt-0.5">
                          {game.completedAt ? new Date(game.completedAt).toLocaleDateString() : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
                        className={`text-xs ${
                          game.result === "white" ? "bg-amber-500/20 text-amber-300 border-amber-500/30" :
                          game.result === "black" ? "bg-purple-500/20 text-purple-300 border-purple-500/30" :
                          "bg-blue-500/20 text-blue-300 border-blue-500/30"
                        }`}
                      >
                        {game.result === "white" ? "White" : game.result === "black" ? "Black" : "Draw"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-[#2a4a6a] text-blue-200 hover:bg-[#2a4a6a]/50"
                        onClick={() => navigate(`/replay/${game.gameCode}`)}
                      >
                        <Play className="w-3 h-3 mr-1" /> Replay
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-12 h-12 text-blue-200/20 mx-auto mb-3" />
                <p className="text-blue-200/30">No games completed yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
