import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";

interface LeaderboardEntry {
  id: string;
  username: string;
  avatar_url: string | null;
  current_streak: number;
  max_streak: number;
  games_won: number;
  games_played: number;
  win_percentage: number;
  rank: number;
}

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth?: () => void;
}

type SortBy = "current_streak" | "max_streak" | "win_percentage";

export const LeaderboardModal = ({ isOpen, onClose, onOpenAuth }: LeaderboardModalProps) => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortBy>("current_streak");

  useEffect(() => {
    if (isOpen) {
      loadLeaderboard();
    }
  }, [isOpen, sortBy]);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      // Refresh materialized view first
      await supabase.rpc("refresh_leaderboard");

      // Fetch leaderboard data
      const { data, error } = await supabase
        .from("leaderboard")
        .select("*")
        .order(sortBy, { ascending: false })
        .limit(50);

      if (error) {
        console.error("Error loading leaderboard:", error);
      } else {
        setEntries(data || []);
      }
    } catch (error) {
      console.error("Error loading leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const userEntry = entries.find((entry) => entry.id === user?.id);
  const userRank = userEntry?.rank;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] bg-parchment-light border border-sepia rounded-2xl shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame overflow-hidden flex flex-col"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center"
            >
              <span className="font-display font-bold text-lg">&times;</span>
            </button>

            <div className="p-6 border-b border-sepia/30">
              <h2 className="font-display text-3xl font-black text-navy mb-2 tracking-tight text-center">
                TABLA DE LIDERES
              </h2>
              <div className="vintage-divider mb-4">
                <span className="text-ink/50 text-xs italic">
                  mejores exploradores de Chile
                </span>
              </div>

              {/* Sort Tabs */}
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => setSortBy("current_streak")}
                  className={`px-4 py-2 rounded-lg font-display font-bold text-xs uppercase tracking-wider transition-all ${
                    sortBy === "current_streak"
                      ? "bg-gold/30 border-2 border-gold text-navy"
                      : "bg-parchment-dark border border-sepia text-ink/60 hover:bg-sepia"
                  }`}
                >
                  🔥 Racha
                </button>
                <button
                  onClick={() => setSortBy("max_streak")}
                  className={`px-4 py-2 rounded-lg font-display font-bold text-xs uppercase tracking-wider transition-all ${
                    sortBy === "max_streak"
                      ? "bg-gold/30 border-2 border-gold text-navy"
                      : "bg-parchment-dark border border-sepia text-ink/60 hover:bg-sepia"
                  }`}
                >
                  ⭐ Mejor
                </button>
                <button
                  onClick={() => setSortBy("win_percentage")}
                  className={`px-4 py-2 rounded-lg font-display font-bold text-xs uppercase tracking-wider transition-all ${
                    sortBy === "win_percentage"
                      ? "bg-gold/30 border-2 border-gold text-navy"
                      : "bg-parchment-dark border border-sepia text-ink/60 hover:bg-sepia"
                  }`}
                >
                  📈 % Victoria
                </button>
              </div>
            </div>

            {/* User Rank (if authenticated and playing) */}
            {user && userEntry && (
              <div className="px-6 py-3 bg-gold/10 border-b border-gold/30">
                <div className="text-xs font-display font-bold text-gold uppercase tracking-wider mb-1">
                  Tu Posición
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold text-navy flex items-center justify-center font-display font-bold">
                    #{userRank}
                  </div>
                  <div className="flex-1">
                    <div className="font-display font-bold text-navy">
                      {userEntry.username}
                    </div>
                    <div className="text-xs text-ink/60 font-mono">
                      {sortBy === "current_streak" && `Racha: ${userEntry.current_streak}`}
                      {sortBy === "max_streak" && `Mejor racha: ${userEntry.max_streak}`}
                      {sortBy === "win_percentage" && `% Victoria: ${userEntry.win_percentage}%`}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Leaderboard List */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {loading ? (
                <div className="text-center py-12">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block text-4xl"
                  >
                    ⏳
                  </motion.div>
                  <p className="mt-4 text-ink/60 font-body">Cargando tabla...</p>
                </div>
              ) : entries.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🗺️</div>
                  <p className="text-navy font-display font-bold text-lg mb-2">
                    No hay exploradores aún
                  </p>
                  <p className="text-ink/60 font-body text-sm">
                    ¡Sé el primero en aparecer en la tabla!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {entries.map((entry, index) => {
                    const isUser = entry.id === user?.id;
                    const isTop3 = index < 3;
                    const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : null;

                    return (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                          isUser
                            ? "bg-gold/20 border-gold shadow-md"
                            : isTop3
                              ? "bg-parchment-dark/30 border-sepia/60"
                              : "bg-parchment/60 border-sepia/40 hover:bg-parchment-dark/20"
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {medal ? (
                            <span className="text-2xl w-8 text-center">{medal}</span>
                          ) : (
                            <div className="w-8 text-center font-mono font-bold text-sm text-ink/40">
                              #{entry.rank}
                            </div>
                          )}
                        </div>

                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-lg ${
                            isTop3 ? "bg-gold text-navy" : "bg-navy text-parchment-light"
                          }`}
                        >
                          {entry.username[0]?.toUpperCase()}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold text-navy truncate">
                            {entry.username}
                            {isUser && (
                              <span className="ml-2 text-xs text-gold">(Tú)</span>
                            )}
                          </div>
                          <div className="text-xs text-ink/50 font-body">
                            {entry.games_won}/{entry.games_played} victorias
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="font-mono font-bold text-navy">
                            {sortBy === "current_streak" && entry.current_streak}
                            {sortBy === "max_streak" && entry.max_streak}
                            {sortBy === "win_percentage" && `${entry.win_percentage}%`}
                          </div>
                          <div className="text-[10px] text-ink/40 uppercase tracking-wider font-display">
                            {sortBy === "current_streak" && "racha"}
                            {sortBy === "max_streak" && "mejor"}
                            {sortBy === "win_percentage" && "victoria"}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {!user && (
              <div className="p-4 border-t border-sepia/30 bg-parchment-dark/20 text-center">
                <p className="text-sm text-ink/60 font-body mb-3">
                  Inicia sesion para aparecer en la tabla de lideres
                </p>
                {onOpenAuth && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="px-6 py-2.5 bg-gold/20 hover:bg-gold/30 border-2 border-gold/50 hover:border-gold rounded-xl font-display font-bold text-sm text-navy hover:text-gold transition-all shadow-sm hover:shadow-md tracking-wide"
                  >
                    UNETE A LA EXPEDICION
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
