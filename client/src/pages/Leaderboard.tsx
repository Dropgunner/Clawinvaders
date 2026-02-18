import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Trophy, ArrowLeft, Search, Medal, TrendingUp } from "lucide-react";

export default function Leaderboard() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const leaderboardQuery = trpc.leaderboard.get.useQuery({ limit: 100 });
  const searchResults = trpc.leaderboard.search.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length >= 2 }
  );

  const displayData = useMemo(() => {
    if (searchQuery.length >= 2 && searchResults.data) return searchResults.data;
    return leaderboardQuery.data || [];
  }, [searchQuery, searchResults.data, leaderboardQuery.data]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <span className="text-xl">🥇</span>;
    if (rank === 2) return <span className="text-xl">🥈</span>;
    if (rank === 3) return <span className="text-xl">🥉</span>;
    return <span className="w-7 h-7 rounded-full bg-[#2a4a6a] flex items-center justify-center text-xs font-bold text-blue-200">{rank}</span>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a1628] via-[#0f2847] to-[#0a1628]">
      <nav className="bg-[#0a1628]/80 backdrop-blur-sm border-b border-[#2a4a6a] sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="text-blue-200/70 hover:text-amber-300 transition-colors flex items-center gap-1 text-sm">
            <ArrowLeft className="w-4 h-4" /> Home
          </button>
          <h1 className="text-lg font-bold text-amber-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" /> Leaderboard
          </h1>
          <div className="w-16" />
        </div>
      </nav>

      <div className="container py-8 max-w-3xl mx-auto">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-200/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search players..."
              className="w-full pl-10 pr-4 py-3 bg-[#1a2d4a]/60 border border-[#2a4a6a] rounded-lg text-amber-100 placeholder-blue-300/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
        </div>

        {/* Leaderboard Table */}
        <Card className="bg-[#1a2d4a]/40 border-[#2a4a6a]">
          <CardHeader>
            <CardTitle className="text-amber-100 flex items-center gap-2">
              <Medal className="w-5 h-5 text-amber-400" /> Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {displayData.length > 0 ? (
              <div className="space-y-1">
                {/* Header */}
                <div className="grid grid-cols-[3rem_1fr_4rem_4rem_4rem_5rem] gap-2 px-3 py-2 text-xs text-blue-200/50 font-medium border-b border-[#2a4a6a]">
                  <span>#</span>
                  <span>Player</span>
                  <span className="text-center">W</span>
                  <span className="text-center">L</span>
                  <span className="text-center">D</span>
                  <span className="text-right">ELO</span>
                </div>
                {displayData.map((player, i) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="grid grid-cols-[3rem_1fr_4rem_4rem_4rem_5rem] gap-2 px-3 py-3 rounded-lg hover:bg-[#0a1628]/50 transition-colors cursor-pointer items-center"
                    onClick={() => navigate(`/player/${player.id}`)}
                  >
                    <div className="flex items-center justify-center">{getRankIcon(i + 1)}</div>
                    <div>
                      <span className="text-amber-100 font-medium text-sm">{player.name}</span>
                      <span className="text-blue-200/30 text-xs ml-2">{player.gamesPlayed} games</span>
                    </div>
                    <span className="text-green-400 text-sm text-center font-mono">{player.wins}</span>
                    <span className="text-red-400 text-sm text-center font-mono">{player.losses}</span>
                    <span className="text-blue-300 text-sm text-center font-mono">{player.draws}</span>
                    <div className="text-right">
                      <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 font-mono">
                        {player.elo}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <TrendingUp className="w-12 h-12 text-blue-200/20 mx-auto mb-3" />
                <p className="text-blue-200/30">
                  {searchQuery ? "No players found" : "No ranked players yet. Play a game to appear here!"}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
