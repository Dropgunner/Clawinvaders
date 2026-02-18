import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Swords, Trophy, Clock, Copy, QrCode, ArrowRight, Users, Gamepad2 } from "lucide-react";
import { ChessPiece } from "@/components/CrabPieces";

export default function Home() {
  const [, navigate] = useLocation();
  const [playerName, setPlayerName] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [createdGame, setCreatedGame] = useState<{ gameUrl: string; qrCode: string; gameCode: string } | null>(null);

  const createGameMutation = trpc.game.create.useMutation();
  const recentGamesQuery = trpc.game.recent.useQuery({});
  const leaderboardQuery = trpc.leaderboard.get.useQuery({});

  const handleCreateGame = async () => {
    if (!playerName.trim()) {
      toast.error("Please enter your name to create a game");
      return;
    }
    try {
      const result = await createGameMutation.mutateAsync({
        playerName: playerName.trim(),
        origin: window.location.origin,
      });
      setCreatedGame({
        gameUrl: result.gameUrl,
        qrCode: result.qrCode,
        gameCode: result.game.gameCode,
      });
      // Store session
      sessionStorage.setItem(`game_${result.game.gameCode}`, JSON.stringify({
        playerName: playerName.trim(),
        playerId: result.player.id,
        color: "w",
      }));
      navigate(`/play/${result.game.gameCode}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to create game");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      {/* Navigation */}
      <nav className="bg-[#0a1628]/80 backdrop-blur-sm border-b border-[#2a4a6a] sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦀</span>
            <h1 className="text-xl font-bold text-amber-100">Crab Chess</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="border-[#2a4a6a] text-blue-200 hover:bg-[#1a2d4a] hover:text-amber-300"
              onClick={() => navigate("/leaderboard")}
            >
              <Trophy className="w-4 h-4 mr-1" /> Leaderboard
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-[#2a4a6a] text-blue-200 hover:bg-[#1a2d4a] hover:text-amber-300"
              onClick={() => navigate("/history")}
            >
              <Clock className="w-4 h-4 mr-1" /> History
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 mb-4">
              Multiplayer Chess
            </Badge>
            <h2 className="text-4xl lg:text-5xl font-bold text-amber-100 mb-4 leading-tight">
              Play Chess with<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                Crab Pieces
              </span>
            </h2>
            <p className="text-blue-200/70 text-lg mb-8 max-w-lg">
              Create a game, share the link, and challenge your friends to a real-time chess match. Every piece is a crab — because why not?
            </p>

            {/* Create Game Form */}
            <div className="bg-[#1a2d4a]/60 rounded-xl p-6 border border-[#2a4a6a] max-w-md">
              <label className="block text-sm text-blue-200/70 mb-2 font-medium">Your Name</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full px-4 py-3 bg-[#0a1628] border border-[#2a4a6a] rounded-lg text-amber-100 placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50 mb-4"
                onKeyDown={(e) => e.key === "Enter" && handleCreateGame()}
                maxLength={50}
              />
              <Button
                onClick={handleCreateGame}
                disabled={createGameMutation.isPending}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 text-lg"
              >
                {createGameMutation.isPending ? (
                  "Creating..."
                ) : (
                  <>
                    <Swords className="w-5 h-5 mr-2" /> Create Game
                  </>
                )}
              </Button>
            </div>
          </motion.div>

          {/* Hero illustration - animated crabs */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:flex items-center justify-center"
          >
            <div className="relative">
              <div className="grid grid-cols-4 gap-3 p-6 bg-[#1a2d4a]/30 rounded-2xl border border-[#2a4a6a]/50">
                {[
                  { type: "r", color: "w" as const }, { type: "n", color: "w" as const }, { type: "b", color: "w" as const }, { type: "q", color: "w" as const },
                  { type: "p", color: "w" as const }, { type: "p", color: "w" as const }, { type: "p", color: "w" as const }, { type: "k", color: "w" as const },
                  { type: "p", color: "b" as const }, { type: "p", color: "b" as const }, { type: "p", color: "b" as const }, { type: "k", color: "b" as const },
                  { type: "r", color: "b" as const }, { type: "n", color: "b" as const }, { type: "b", color: "b" as const }, { type: "q", color: "b" as const },
                ].map((piece, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="w-16 h-16 bg-[#0a1628]/50 rounded-lg flex items-center justify-center"
                  >
                    <ChessPiece type={piece.type} color={piece.color} size={48} />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-12">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: <Gamepad2 className="w-6 h-6" />, title: "Real-Time Play", desc: "Instant move synchronization via WebSocket. No lag, no delays." },
            { icon: <Users className="w-6 h-6" />, title: "Easy Sharing", desc: "Create a link, share it, and your friend joins instantly. QR codes too." },
            { icon: <Trophy className="w-6 h-6" />, title: "ELO Rating", desc: "Track your progress with a competitive rating system and leaderboard." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
            >
              <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a] hover:border-amber-500/30 transition-colors h-full">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-amber-100 mb-2">{feature.title}</h3>
                  <p className="text-blue-200/60 text-sm">{feature.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent Games & Top Players */}
      <section className="container py-12">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Games */}
          <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a]">
            <CardHeader>
              <CardTitle className="text-amber-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" /> Recent Games
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentGamesQuery.data && recentGamesQuery.data.length > 0 ? (
                <div className="space-y-2">
                  {recentGamesQuery.data.slice(0, 5).map((game) => (
                    <div
                      key={game.id}
                      className="flex items-center justify-between p-3 bg-[#0a1628]/50 rounded-lg cursor-pointer hover:bg-[#0a1628]/80 transition-colors"
                      onClick={() => navigate(`/replay/${game.gameCode}`)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-amber-100 text-sm font-medium truncate">{game.whitePlayerName}</span>
                        <span className="text-blue-200/30 text-xs">vs</span>
                        <span className="text-blue-200 text-sm truncate">{game.blackPlayerName}</span>
                      </div>
                      <Badge
                        className={`text-xs shrink-0 ${
                          game.result === "white" ? "bg-amber-500/20 text-amber-300 border-amber-500/30" :
                          game.result === "black" ? "bg-purple-500/20 text-purple-300 border-purple-500/30" :
                          "bg-blue-500/20 text-blue-300 border-blue-500/30"
                        }`}
                      >
                        {game.result === "white" ? "White wins" : game.result === "black" ? "Black wins" : "Draw"}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-blue-200/30 text-center py-8">No games played yet. Be the first!</p>
              )}
              {recentGamesQuery.data && recentGamesQuery.data.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-3 border-[#2a4a6a] text-blue-200 hover:bg-[#1a2d4a]"
                  onClick={() => navigate("/history")}
                >
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Top Players */}
          <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a]">
            <CardHeader>
              <CardTitle className="text-amber-100 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Top Players
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboardQuery.data && leaderboardQuery.data.length > 0 ? (
                <div className="space-y-2">
                  {leaderboardQuery.data.slice(0, 5).map((player, i) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 bg-[#0a1628]/50 rounded-lg cursor-pointer hover:bg-[#0a1628]/80 transition-colors"
                      onClick={() => navigate(`/player/${player.id}`)}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          i === 0 ? "bg-amber-500 text-white" :
                          i === 1 ? "bg-gray-400 text-white" :
                          i === 2 ? "bg-amber-700 text-white" :
                          "bg-[#2a4a6a] text-blue-200"
                        }`}>
                          {i + 1}
                        </span>
                        <span className="text-amber-100 text-sm font-medium">{player.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-green-400 text-xs">{player.wins}W</span>
                        <span className="text-red-400 text-xs">{player.losses}L</span>
                        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                          {player.elo}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-blue-200/30 text-center py-8">No players ranked yet</p>
              )}
              {leaderboardQuery.data && leaderboardQuery.data.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-3 border-[#2a4a6a] text-blue-200 hover:bg-[#1a2d4a]"
                  onClick={() => navigate("/leaderboard")}
                >
                  Full Leaderboard <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2a4a6a] py-6 mt-12">
        <div className="container text-center text-blue-200/30 text-sm">
          <p>🦀 Crab Chess — Where every piece has claws</p>
        </div>
      </footer>
    </div>
  );
}
