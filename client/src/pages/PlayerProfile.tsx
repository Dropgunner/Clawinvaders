import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Swords, TrendingUp, Play } from "lucide-react";

export default function PlayerProfile() {
  const params = useParams<{ playerId: string }>();
  const playerId = parseInt(params.playerId || "0");
  const [, navigate] = useLocation();

  const playerQuery = trpc.player.getById.useQuery({ id: playerId }, { enabled: playerId > 0 });
  const gamesQuery = trpc.player.games.useQuery({ playerId }, { enabled: playerId > 0 });

  const player = playerQuery.data;
  const games = gamesQuery.data || [];

  if (!player) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628] flex items-center justify-center">
        <p className="text-blue-200/50">Loading player...</p>
      </div>
    );
  }

  const winRate = player.gamesPlayed > 0 ? Math.round((player.wins / player.gamesPlayed) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      <nav className="bg-[#0a1628]/80 backdrop-blur-sm border-b border-[#2a4a6a] sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <button onClick={() => navigate("/leaderboard")} className="text-blue-200/70 hover:text-amber-300 transition-colors flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Leaderboard
          </button>
          <h1 className="text-lg font-bold text-amber-100">Player Profile</h1>
          <div className="w-16" />
        </div>
      </nav>

      <div className="container py-8 max-w-3xl mx-auto">
        {/* Player Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-[#1a2d4a]/60 border-[#2a4a6a] mb-6">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-3xl">
                  🦀
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-amber-100">{player.name}</h2>
                  <p className="text-blue-200/50 text-sm">Joined {new Date(player.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="ml-auto">
                  <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-lg px-4 py-1">
                    {player.elo} ELO
                  </Badge>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#0a1628]/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-amber-100">{player.gamesPlayed}</p>
                  <p className="text-blue-200/50 text-xs mt-1">Games</p>
                </div>
                <div className="bg-[#0a1628]/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-400">{player.wins}</p>
                  <p className="text-blue-200/50 text-xs mt-1">Wins</p>
                </div>
                <div className="bg-[#0a1628]/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-red-400">{player.losses}</p>
                  <p className="text-blue-200/50 text-xs mt-1">Losses</p>
                </div>
                <div className="bg-[#0a1628]/50 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-blue-300">{player.draws}</p>
                  <p className="text-blue-200/50 text-xs mt-1">Draws</p>
                </div>
              </div>

              {/* Win Rate Bar */}
              {player.gamesPlayed > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-blue-200/50 mb-1">
                    <span>Win Rate</span>
                    <span>{winRate}%</span>
                  </div>
                  <div className="h-2 bg-[#0a1628] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${winRate}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Game History */}
        <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a]">
          <CardHeader>
            <CardTitle className="text-amber-100 flex items-center gap-2">
              <Swords className="w-5 h-5 text-amber-400" /> Match History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {games.length > 0 ? (
              <div className="space-y-2">
                {games.map((game, i) => {
                  const isWhite = game.whitePlayerId === playerId;
                  const won = (isWhite && game.result === "white") || (!isWhite && game.result === "black");
                  const lost = (isWhite && game.result === "black") || (!isWhite && game.result === "white");
                  const opponent = isWhite ? game.blackPlayerName : game.whitePlayerName;

                  return (
                    <motion.div
                      key={game.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center justify-between p-3 bg-[#0a1628]/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-8 rounded-full ${won ? "bg-green-500" : lost ? "bg-red-500" : "bg-blue-500"}`} />
                        <div>
                          <p className="text-amber-100 text-sm">vs <span className="font-medium">{opponent}</span></p>
                          <p className="text-blue-200/30 text-xs">
                            {isWhite ? "White" : "Black"} · {game.completedAt ? new Date(game.completedAt).toLocaleDateString() : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${won ? "bg-green-500/20 text-green-300 border-green-500/30" : lost ? "bg-red-500/20 text-red-300 border-red-500/30" : "bg-blue-500/20 text-blue-300 border-blue-500/30"}`}>
                          {won ? "Win" : lost ? "Loss" : "Draw"}
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-[#2a4a6a] text-blue-200 hover:bg-[#2a4a6a]/50 h-7 text-xs"
                          onClick={() => navigate(`/replay/${game.gameCode}`)}
                        >
                          <Play className="w-3 h-3" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <p className="text-blue-200/30 text-center py-8">No games played yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
