import { motion, AnimatePresence } from "framer-motion";
import type { GameStats } from "../hooks/useStats";

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
  winPercentage: number;
}

export const StatsModal = ({
  isOpen,
  onClose,
  stats,
  winPercentage,
}: StatsModalProps) => {
  const maxGuesses = Math.max(...Object.values(stats.guessDistribution), 1);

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
            className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl p-6 shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center"
            >
              <span className="font-display font-bold text-lg">&times;</span>
            </button>

            <div className="relative z-10">
              <h2 className="font-display text-3xl font-black text-navy mb-2 tracking-tight text-center">
                ESTADISTICAS
              </h2>
              <div className="vintage-divider mb-6">
                <span className="text-ink/50 text-xs italic">registro de expediciones</span>
              </div>

              {/* Main Stats */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-navy">
                    {stats.gamesPlayed}
                  </div>
                  <div className="text-[10px] text-ink/50 uppercase tracking-wider font-display mt-1">
                    Jugadas
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-forest">
                    {winPercentage}
                  </div>
                  <div className="text-[10px] text-ink/50 uppercase tracking-wider font-display mt-1">
                    % Victoria
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-gold">
                    {stats.currentStreak}
                  </div>
                  <div className="text-[10px] text-ink/50 uppercase tracking-wider font-display mt-1">
                    Racha
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-mono font-bold text-terracotta">
                    {stats.maxStreak}
                  </div>
                  <div className="text-[10px] text-ink/50 uppercase tracking-wider font-display mt-1">
                    Mejor
                  </div>
                </div>
              </div>

              {/* Distribution */}
              <div className="bg-parchment-dark/40 rounded-xl p-4 border border-sepia/40">
                <h3 className="text-sm font-display font-bold text-navy mb-3 uppercase tracking-wider">
                  Distribucion de Intentos
                </h3>
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5, 6].map((num) => {
                    const count = stats.guessDistribution[num] || 0;
                    const percentage =
                      maxGuesses > 0 ? (count / maxGuesses) * 100 : 0;
                    return (
                      <div key={num} className="flex items-center gap-2">
                        <div className="text-xs font-mono font-bold text-navy w-4">
                          {num}
                        </div>
                        <div className="flex-1 bg-parchment/60 rounded-full h-6 overflow-hidden border border-sepia/30 relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.6, delay: num * 0.1 }}
                            className="h-full bg-gradient-to-r from-gold to-terracotta flex items-center justify-end pr-2"
                          >
                            {count > 0 && (
                              <span className="text-xs font-mono font-bold text-parchment-light">
                                {count}
                              </span>
                            )}
                          </motion.div>
                          {count === 0 && (
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono text-ink/30">
                              0
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Streak indicator */}
              {stats.currentStreak > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="mt-4 text-center p-3 bg-gold/10 border border-gold/30 rounded-lg"
                >
                  <div className="text-sm font-display font-bold text-gold">
                    🔥 Racha activa: {stats.currentStreak}{" "}
                    {stats.currentStreak === 1 ? "dia" : "dias"}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
