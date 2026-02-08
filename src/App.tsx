import { useGame, MAX_ATTEMPTS } from "./hooks/useGame";
import { useStats } from "./hooks/useStats";
import { useState, useEffect, useMemo, useRef } from "react";
import { ComunaImage } from "./components/ComunaImage";
import { GuessInput } from "./components/GuessInput";
import { GuessRow } from "./components/GuessRow";
import { HintRow } from "./components/HintRow";
import { HelpModal } from "./components/HelpModal";
import { StatsModal } from "./components/StatsModal";
import { LeaderboardModal } from "./components/LeaderboardModal";
import { VintageConfetti } from "./components/VintageConfetti";
import { ShareButton } from "./components/ShareButton";
import { AuthModal } from "./components/AuthModal";
import { UserMenu } from "./components/UserMenu";
import { ComunaInfoCard } from "./components/ComunaInfoCard";
import { generateShareText } from "./utils/share";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";

function App() {
  const {
    status,
    target,
    comunas,
    guesses,
    timeline,
    addGuess,
    useHint,
    hintsUsed,
    turnsUsed,
    attemptsRemaining,
    loading,
    restart,
  } = useGame();
  const { stats, recordWin, recordLoss, winPercentage } = useStats();
  const [showHelp, setShowHelp] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [statsRecorded, setStatsRecorded] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [previousGuessCount, setPreviousGuessCount] = useState(0);
  const [showEndOverlay, setShowEndOverlay] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const shareText = useMemo(() => {
    if (status === "won" || status === "lost") {
      return generateShareText(status === "won", guesses.length, MAX_ATTEMPTS, guesses);
    }
    return "";
  }, [status, guesses]);

  // Hint button label and cost based on next hint type
  const nextHintLabel = hintsUsed === 0 ? "ZONA" : hintsUsed === 1 ? "REGION" : "PROVINCIA";
  const nextHintCost = hintsUsed === 0 ? 1 : 2;

  // Record stats when game ends
  useEffect(() => {
    if ((status === "won" || status === "lost") && !statsRecorded) {
      if (status === "won") {
        recordWin(guesses.length);
      } else {
        recordLoss();
      }
      setStatsRecorded(true);
      setShowEndOverlay(true);
    }
  }, [status, guesses.length, statsRecorded, recordWin, recordLoss]);

  // Reset state when game restarts
  useEffect(() => {
    if (status === "playing") {
      setStatsRecorded(false);
      setShowEndOverlay(true);
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [status]);

  // Trigger confetti on milestone achievements
  useEffect(() => {
    if (guesses.length > previousGuessCount && guesses.length > 0) {
      const latestGuess = guesses[0];

      if (latestGuess.showDirection && !guesses.slice(1).some(g => g.showDirection)) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 100);
      }

      if (latestGuess.temperature === "burning") {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 100);
      }

      setPreviousGuessCount(guesses.length);
    }
  }, [guesses, previousGuessCount]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 font-body relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            className="text-6xl md:text-7xl mb-6 inline-block text-gold/60 font-display"
          >
            &#10022;
          </motion.div>
          <h1 className="font-display text-4xl md:text-5xl font-black text-navy tracking-tight mb-2">
            CHILELE
          </h1>
          <p className="font-body italic text-ink/50 text-sm tracking-wider">
            Preparando expedicion...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col items-center p-3 md:p-6 font-body relative">
        <VintageConfetti trigger={showConfetti} />
        <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
        <StatsModal
          isOpen={showStats}
          onClose={() => setShowStats(false)}
          stats={stats}
          winPercentage={winPercentage}
        />
        <LeaderboardModal
          isOpen={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
          onOpenAuth={() => {
            setShowLeaderboard(false);
            setShowAuth(true);
          }}
        />
        <AuthModal
          isOpen={showAuth}
          onClose={() => setShowAuth(false)}
          initialMode="signin"
        />

        {/* Header - full width */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-5xl mb-4 md:mb-6 relative z-30"
        >
          <div className="flex items-center justify-between gap-3">
            {/* Left actions */}
            <div className="flex items-center gap-1.5 md:gap-2">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowStats(true)}
                className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-parchment-dark hover:bg-gold/20 border-2 border-sepia hover:border-gold text-navy hover:text-gold transition-all flex items-center justify-center shadow-sm hover:shadow-md relative"
                title="Ver estadisticas"
              >
                <span className="font-display font-bold text-sm md:text-base">📊</span>
                {stats.currentStreak > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.2 }}
                    className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-gold rounded-full border-2 border-navy flex items-center justify-center shadow-md"
                  >
                    <span className="text-[8px] md:text-[10px] font-mono font-bold text-navy">
                      {stats.currentStreak}
                    </span>
                  </motion.div>
                )}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowLeaderboard(true)}
                className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-parchment-dark hover:bg-terracotta/20 border-2 border-sepia hover:border-terracotta text-navy hover:text-terracotta transition-all flex items-center justify-center shadow-sm hover:shadow-md"
                title="Tabla de lideres"
              >
                <span className="font-display font-bold text-sm md:text-base">🏆</span>
              </motion.button>
            </div>

            {/* Center title */}
            <div className="text-center flex-1 min-w-0">
              <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-black text-navy tracking-tight leading-none">
                CHILELE
              </h1>
              <div className="vintage-divider mt-0.5">
                <p className="font-body italic text-ink/60 text-[10px] md:text-xs tracking-[0.2em]">
                  Adivina la Comuna
                </p>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1.5 md:gap-2">
              <UserMenu onOpenAuth={() => setShowAuth(true)} onOpenStats={() => setShowStats(true)} />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowHelp(true)}
                className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-parchment-dark hover:bg-navy/10 border-2 border-sepia hover:border-navy text-navy transition-all flex items-center justify-center shadow-sm hover:shadow-md"
                title="Ayuda"
              >
                <span className="font-display font-bold text-sm md:text-base">?</span>
              </motion.button>
            </div>
          </div>
        </motion.header>

        {/* Main Content - 2 panels on desktop */}
        <div className="w-full max-w-5xl flex-1 relative z-10">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">

            {/* Left Panel - Map */}
            <div className="w-full lg:w-[380px] lg:flex-shrink-0">
              <div className="bg-parchment-light rounded-2xl border border-sepia shadow-[0_4px_24px_rgba(139,119,86,0.15)] p-4 md:p-6 lg:sticky lg:top-6">
                <div className="flex justify-center py-2 md:py-4">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 180, damping: 22 }}
                    className="relative"
                  >
                    {target && (
                      <ComunaImage
                        code={target.code}
                        className="h-48 md:h-64 lg:h-72 w-auto"
                      />
                    )}
                  </motion.div>
                </div>

                {/* Attempt Counter + Hint Button */}
                {status === "playing" && (
                  <div className="flex items-center justify-between px-1 mt-3 pt-3 border-t border-sepia/30">
                    <div className="text-xs md:text-sm text-ink/60 font-body">
                      Intentos{" "}
                      <span className="font-mono font-bold text-navy">
                        {turnsUsed}/{MAX_ATTEMPTS}
                      </span>
                    </div>
                    {hintsUsed < 3 && attemptsRemaining >= nextHintCost && (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={useHint}
                        className="px-3 py-1 md:px-4 md:py-1.5 bg-gold/20 hover:bg-gold/30 border-2 border-gold/50 hover:border-gold rounded-lg text-[10px] md:text-xs font-display font-bold text-navy hover:text-gold transition-all shadow-sm hover:shadow-md relative overflow-hidden"
                        title={`Consume ${nextHintCost} ${nextHintCost === 1 ? "intento" : "intentos"}`}
                      >
                        <motion.div
                          animate={{ x: ["-100%", "100%"] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent"
                        />
                        <span className="relative z-10">PISTA: {nextHintLabel} (-{nextHintCost})</span>
                      </motion.button>
                    )}
                  </div>
                )}

                {/* Game ended - show result summary in map panel */}
                {(status === "won" || status === "lost") && !showEndOverlay && target && (
                  <div className="mt-3 pt-3 border-t border-sepia/30 space-y-3">
                    <ComunaInfoCard target={target} accent={status === "won" ? "forest" : "terracotta"} />
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowEndOverlay(true)}
                        className="flex-1 px-3 py-2 bg-parchment-dark hover:bg-sepia border border-sepia rounded-lg text-xs font-display font-bold text-navy transition-all"
                      >
                        VER RESUMEN
                      </button>
                      <button
                        onClick={restart}
                        className="flex-1 px-3 py-2 bg-navy hover:bg-navy/90 text-parchment-light rounded-lg text-xs font-display font-bold transition-all"
                      >
                        NUEVA EXPEDICION
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel - Game Controls & Guesses */}
            <div className="w-full lg:flex-1 min-w-0">
              <div className="bg-parchment-light rounded-2xl border border-sepia shadow-[0_4px_24px_rgba(139,119,86,0.15)] p-4 md:p-6">
                {status === "playing" && (
                  <div className="relative z-20 mb-4">
                    <GuessInput
                      onGuess={addGuess}
                      disabled={loading}
                      comunas={comunas}
                    />
                  </div>
                )}

                <div
                  ref={scrollRef}
                  className="space-y-2 max-h-[350px] md:max-h-[450px] lg:max-h-[520px] overflow-y-auto pr-1 md:pr-2 custom-scrollbar"
                >
                  <AnimatePresence>
                    {timeline.map((entry, i) =>
                      entry.kind === "guess" ? (
                        <GuessRow key={`guess-${i}`} guess={entry.data} />
                      ) : (
                        <HintRow key={`hint-${i}`} hint={entry.data} />
                      )
                    )}
                  </AnimatePresence>
                </div>

                {timeline.length === 0 && status === "playing" && (
                  <div className="text-center py-8 md:py-12">
                    <div className="text-4xl mb-3 opacity-20 font-display text-sepia">&#10022;</div>
                    <p className="text-sm text-ink/50 font-body italic">
                      Escribe el nombre de una comuna para comenzar tu expedicion
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 md:mt-8 pb-4 text-[10px] text-sepia font-body font-medium tracking-widest uppercase relative z-10">
          Hecho con amor en Chile
        </div>

        {/* Victory Overlay */}
        <AnimatePresence>
          {status === "won" && showEndOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
              onClick={() => setShowEndOverlay(false)}
            >
              <motion.div
                initial={{ scale: 0.8, rotate: -2 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 150, damping: 18 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame overflow-hidden"
              >
                {/* Close button */}
                <button
                  onClick={() => setShowEndOverlay(false)}
                  className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center"
                  title="Ver intentos"
                >
                  <span className="font-display font-bold text-lg">&times;</span>
                </button>

                <div className="p-8 text-center overflow-y-auto max-h-[85vh]">
                  <div className="relative z-10">
                    <div className="text-5xl mb-3 font-display text-gold">&#9733;</div>
                    <h2 className="font-display text-3xl md:text-4xl font-black text-navy mb-2 tracking-tight">
                      TERRITORIO DESCUBIERTO
                    </h2>
                    <div className="vintage-divider mb-6">
                      <span className="text-ink/50 text-xs italic">expedicion completada</span>
                    </div>
                    <p className="font-body text-navy/80 text-lg mb-6">
                      La comuna secreta era: <br />
                      <span className="text-2xl font-display font-bold text-navy block mt-2">
                        {target?.nombre}
                      </span>
                    </p>

                    <div className="bg-parchment-dark rounded-xl p-4 mb-4 border border-sepia">
                      <div className="text-xs text-ink/50 uppercase tracking-widest mb-2 font-display">
                        Intentos
                      </div>
                      <div className="text-3xl font-mono font-bold text-navy">
                        {guesses.length}/{MAX_ATTEMPTS}
                      </div>
                      {hintsUsed > 0 && (
                        <div className="text-xs text-gold mt-1 font-body">
                          {hintsUsed} {hintsUsed === 1 ? "pista usada" : "pistas usadas"}
                        </div>
                      )}
                    </div>

                    {target && <ComunaInfoCard target={target} accent="forest" />}

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="mt-4 mb-3"
                    >
                      <ShareButton shareText={shareText} />
                    </motion.div>

                    <button
                      onClick={restart}
                      className="w-full px-6 py-4 bg-navy hover:bg-navy/90 text-parchment-light font-display font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 text-lg tracking-wide"
                    >
                      NUEVA EXPEDICION
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loss Overlay */}
        <AnimatePresence>
          {status === "lost" && showEndOverlay && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
              onClick={() => setShowEndOverlay(false)}
            >
              <motion.div
                initial={{ scale: 0.8, rotate: 2 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 150, damping: 18 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame overflow-hidden"
              >
                {/* Close button */}
                <button
                  onClick={() => setShowEndOverlay(false)}
                  className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center"
                  title="Ver intentos"
                >
                  <span className="font-display font-bold text-lg">&times;</span>
                </button>

                <div className="p-8 text-center overflow-y-auto max-h-[85vh]">
                  <div className="relative z-10">
                    <div className="text-5xl mb-3 font-display text-terracotta">&#10007;</div>
                    <h2 className="font-display text-3xl md:text-4xl font-black text-terracotta mb-2 tracking-tight">
                      EXPEDICION PERDIDA
                    </h2>
                    <div className="vintage-divider mb-6">
                      <span className="text-ink/50 text-xs italic">territorio no descubierto</span>
                    </div>
                    <p className="font-body text-navy/80 text-lg mb-6">
                      La comuna secreta era: <br />
                      <span className="text-2xl font-display font-bold text-terracotta block mt-2">
                        {target?.nombre}
                      </span>
                    </p>

                    <div className="bg-parchment-dark rounded-xl p-4 mb-4 border border-sepia">
                      <div className="text-xs text-ink/50 uppercase tracking-widest mb-2 font-display">
                        Intentos
                      </div>
                      <div className="text-3xl font-mono font-bold text-navy">
                        {MAX_ATTEMPTS}/{MAX_ATTEMPTS}
                      </div>
                      <div className="text-xs text-ink/50 mt-1 font-body">
                        intentos agotados
                      </div>
                    </div>

                    {target && <ComunaInfoCard target={target} accent="terracotta" />}

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 }}
                      className="mt-4 mb-3"
                    >
                      <ShareButton shareText={shareText} />
                    </motion.div>

                    <button
                      onClick={restart}
                      className="w-full px-6 py-4 bg-navy hover:bg-navy/90 text-parchment-light font-display font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 text-lg tracking-wide"
                    >
                      NUEVA EXPEDICION
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
