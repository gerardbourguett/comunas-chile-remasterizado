import { motion, AnimatePresence } from "framer-motion";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CheckExplanation = ({
  icon,
  title,
  desc,
}: {
  icon: string;
  title: string;
  desc: string;
}) => (
  <div className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-xl border border-white/5">
    <div className="text-2xl mt-1">{icon}</div>
    <div>
      <h3 className="font-bold text-white text-sm uppercase tracking-wider mb-1">
        {title}
      </h3>
      <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
    </div>
  </div>
);

export const HelpModal = ({ isOpen, onClose }: HelpModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col pointer-events-auto">
              {/* Header */}
              <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <h2 className="text-xl font-black text-white tracking-tight">
                  CÓMO JUGAR
                </h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-5 overflow-y-auto space-y-6 custom-scrollbar">
                <section>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mb-4">
                    <p className="text-emerald-300 text-sm font-medium text-center">
                      📡 <b>OBJETIVO:</b> Adivina la comuna secreta. <br />
                      ¡Desbloquea el GPS acertando Región y Provincia!
                    </p>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
                    Los 5 Indicadores
                  </h3>

                  <CheckExplanation
                    icon="🏳️"
                    title="Región"
                    desc="Indica si la comuna pertenece a la misma región."
                  />
                  <CheckExplanation
                    icon="📍"
                    title="Provincia"
                    desc="Indica si pertenece a la misma provincia. ¡Clave para activar el GPS!"
                  />
                  <CheckExplanation
                    icon="👥"
                    title="Población"
                    desc=" COMPARACIÓN: Si ves un (+), la comuna oculta tiene MÁS habitantes. Si ves un (-), tiene MENOS."
                  />
                  <CheckExplanation
                    icon="📊"
                    title="IDH"
                    desc="Índice de Desarrollo Humano (2005). Indica si el nivel de desarrollo es similar (Alto, Medio, etc)."
                  />
                  <CheckExplanation
                    icon="🏛️"
                    title="Capital"
                    desc="Te dice si coincide el estatus de Capital Regional o Provincial."
                  />
                </section>

                <section>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Colores del Termómetro
                  </h3>
                  <div className="grid grid-cols-5 gap-1 text-[10px] text-center font-bold text-white">
                    <div className="bg-slate-600 py-1 rounded">
                      🥶 &gt;500km
                    </div>
                    <div className="bg-sky-400 py-1 rounded">❄️ &gt;200km</div>
                    <div className="bg-yellow-500 py-1 rounded">
                      😐 &gt;80km
                    </div>
                    <div className="bg-orange-500 py-1 rounded">
                      🍊 &gt;20km
                    </div>
                    <div className="bg-red-500 py-1 rounded">🔥 Cerca</div>
                  </div>
                </section>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
