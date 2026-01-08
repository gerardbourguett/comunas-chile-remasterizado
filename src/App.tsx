import { useGame } from "./hooks/useGame";
import { useState } from "react";
import { ComunaImage } from "./components/ComunaImage";
import { GuessInput } from "./components/GuessInput";
import { GuessRow } from "./components/GuessRow";
import { HelpModal } from "./components/HelpModal";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const { status, target, comunas, guesses, addGuess, loading, restart } =
    useGame();
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] bg-emerald-600/10 blur-[120px] rounded-full"></div>
      </div>

      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />

      {/* Header with Help Button */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mb-4 md:mb-6 text-center relative z-10"
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2">
          <button
            onClick={() => setShowHelp(true)}
            className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-800/50 hover:bg-slate-700/50 border border-white/10 text-slate-300 hover:text-white transition-all flex items-center justify-center backdrop-blur-md shadow-lg"
          >
            <span className="font-bold text-sm md:text-base">?</span>
          </button>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 tracking-tighter drop-shadow-[0_2px_10px_rgba(52,211,153,0.5)] mb-1 md:mb-2">
          CHILELE
        </h1>
        <p className="text-slate-400 text-[10px] md:text-xs font-bold tracking-[0.3em] uppercase opacity-80">
          Adivina la Comuna
        </p>
      </motion.div>

      <div className="w-full max-w-lg bg-slate-900/40 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden p-4 md:p-6 relative z-10">
        {/* Ambient Glow in Card */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 md:w-48 md:h-48 bg-emerald-500/20 blur-[60px] md:blur-[80px] rounded-full pointer-events-none"></div>

        <div className="relative z-10 flex flex-col gap-4 md:gap-6">
          <div className="flex justify-center py-2 md:py-6 relative">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="relative"
            >
              <ComunaImage
                code={target ? target.code : "00000"}
                className="h-48 md:h-72 w-auto drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              />
            </motion.div>
          </div>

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
              {guesses.map((g, i) => (
                <GuessRow key={i} guess={g} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="mt-8 text-[10px] text-slate-600 font-medium tracking-widest uppercase relative z-10">
        Hecho con ❤️ en Chile
      </div>

      {/* Victory Overlay */}
      <AnimatePresence>
        {status === "won" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.5, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md bg-slate-900 border border-emerald-500/30 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-emerald-500/10 blur-xl"></div>

              <div className="relative z-10">
                <div className="text-6xl mb-4 animate-bounce">🎉</div>
                <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2 tracking-tight">
                  ¡GANASTE!
                </h2>
                <p className="text-slate-300 text-lg mb-8">
                  La comuna secreta era: <br />
                  <span className="text-2xl font-bold text-white block mt-2">
                    {target?.nombre}
                  </span>
                </p>

                <div className="bg-slate-800/50 rounded-xl p-4 mb-8 border border-white/5">
                  <div className="text-xs text-slate-400 uppercase tracking-widest mb-2">
                    Intentos
                  </div>
                  <div className="text-3xl font-black text-white">
                    {guesses.length}
                  </div>
                </div>

                <button
                  onClick={restart}
                  className="w-full px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/40 transform hover:-translate-y-1 active:translate-y-0 text-lg tracking-wide"
                >
                  JUGAR DE NUEVO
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
