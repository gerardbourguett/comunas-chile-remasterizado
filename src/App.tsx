import { useGame, MAX_ATTEMPTS } from "./hooks/useGame";
import { useState } from "react";
import { ComunaImage } from "./components/ComunaImage";
import { GuessInput } from "./components/GuessInput";
import { GuessRow } from "./components/GuessRow";
import { HintRow } from "./components/HintRow";
import { HelpModal } from "./components/HelpModal";
import { motion, AnimatePresence } from "framer-motion";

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
    attemptsRemaining,
    loading,
    restart,
  } = useGame();
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-body relative">
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md mb-4 md:mb-6 text-center relative z-10"
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2">
          <button
            onClick={() => setShowHelp(true)}
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center shadow-sm"
          >
            <span className="font-display font-bold text-sm md:text-base">?</span>
          </button>
        </div>
        <h1 className="font-display text-4xl md:text-6xl font-black text-navy tracking-tight mb-1 md:mb-2">
          CHILELE
        </h1>
        <div className="vintage-divider">
          <p className="font-body italic text-ink/60 text-[10px] md:text-xs tracking-[0.2em]">
            Adivina la Comuna
          </p>
        </div>
      </motion.div>

      {/* Main Card */}
      <div className="w-full max-w-lg bg-parchment-light rounded-2xl border border-sepia shadow-[0_4px_24px_rgba(139,119,86,0.15)] p-4 md:p-6 relative z-10">
        <div className="flex flex-col gap-4 md:gap-6">
          <div className="flex justify-center py-2 md:py-6 relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 22 }}
              className="relative"
            >
              <ComunaImage
                code={target ? target.code : "00000"}
                className="h-48 md:h-72 w-auto"
              />
            </motion.div>
          </div>

          {/* Attempt Counter + Hint Button */}
          {status === "playing" && (
            <div className="flex items-center justify-between px-1">
              <div className="text-xs md:text-sm text-ink/60 font-body">
                Intentos{" "}
                <span className="font-mono font-bold text-navy">
                  {timeline.length}/{MAX_ATTEMPTS}
                </span>
              </div>
              {hintsUsed < 3 && attemptsRemaining > 1 && (
                <button
                  onClick={useHint}
                  className="px-3 py-1 md:px-4 md:py-1.5 bg-gold/20 hover:bg-gold/30 border border-gold/50 rounded-lg text-xs md:text-sm font-display font-bold text-navy transition-colors"
                >
                  PISTA ({3 - hintsUsed})
                </button>
              )}
            </div>
          )}

          {status === "playing" && (
            <div className="relative z-20">
              <GuessInput
                onGuess={addGuess}
                disabled={loading}
                comunas={comunas}
              />
            </div>
          )}

          <div className="mt-1 md:mt-2 space-y-2 max-h-[300px] md:max-h-[400px] overflow-y-auto pr-1 md:pr-2 custom-scrollbar">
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
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-[10px] text-sepia font-body font-medium tracking-widest uppercase relative z-10">
        Hecho con amor en Chile
      </div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {status === "won" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -2 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 18 }}
              className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl p-8 text-center shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame"
            >
              <div className="relative z-10">
                <div className="text-5xl mb-3 font-display text-gold">&#9733;</div>
                <h2 className="font-display text-3xl md:text-4xl font-black text-navy mb-2 tracking-tight">
                  TERRITORIO DESCUBIERTO
                </h2>
                <div className="vintage-divider mb-6">
                  <span className="text-ink/50 text-xs italic">expedicion completada</span>
                </div>
                <p className="font-body text-navy/80 text-lg mb-8">
                  La comuna secreta era: <br />
                  <span className="text-2xl font-display font-bold text-navy block mt-2">
                    {target?.nombre}
                  </span>
                </p>

                <div className="bg-parchment-dark rounded-xl p-4 mb-8 border border-sepia">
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

                <button
                  onClick={restart}
                  className="w-full px-6 py-4 bg-navy hover:bg-navy/90 text-parchment-light font-display font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 text-lg tracking-wide"
                >
                  NUEVA EXPEDICION
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loss Overlay */}
      <AnimatePresence>
        {status === "lost" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, rotate: 2 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 18 }}
              className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl p-8 text-center shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame"
            >
              <div className="relative z-10">
                <div className="text-5xl mb-3 font-display text-terracotta">&#10007;</div>
                <h2 className="font-display text-3xl md:text-4xl font-black text-terracotta mb-2 tracking-tight">
                  EXPEDICION PERDIDA
                </h2>
                <div className="vintage-divider mb-6">
                  <span className="text-ink/50 text-xs italic">territorio no descubierto</span>
                </div>
                <p className="font-body text-navy/80 text-lg mb-8">
                  La comuna secreta era: <br />
                  <span className="text-2xl font-display font-bold text-terracotta block mt-2">
                    {target?.nombre}
                  </span>
                </p>

                <div className="bg-parchment-dark rounded-xl p-4 mb-8 border border-sepia">
                  <div className="text-xs text-ink/50 uppercase tracking-widest mb-2 font-display">
                    Intentos
                  </div>
                  <div className="text-3xl font-mono font-bold text-navy">
                    {MAX_ATTEMPTS}/{MAX_ATTEMPTS}
                  </div>
                  <div className="text-xs text-ink/40 mt-1 font-body">
                    intentos agotados
                  </div>
                </div>

                <button
                  onClick={restart}
                  className="w-full px-6 py-4 bg-navy hover:bg-navy/90 text-parchment-light font-display font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 text-lg tracking-wide"
                >
                  NUEVA EXPEDICION
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
