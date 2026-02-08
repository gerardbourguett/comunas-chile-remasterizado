import { motion, AnimatePresence } from "framer-motion";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CheckExplanation = ({
  numeral,
  title,
  desc,
}: {
  numeral: string;
  title: string;
  desc: string;
}) => (
  <div className="flex items-start gap-3 p-3 bg-parchment rounded-xl border border-sepia/40">
    <div className="text-xl font-display font-bold text-navy mt-0.5 min-w-[28px] text-center">
      {numeral}
    </div>
    <div>
      <h3 className="font-display font-bold text-navy text-sm uppercase tracking-wider mb-1">
        {title}
      </h3>
      <p className="text-xs text-ink/50 font-body leading-relaxed">{desc}</p>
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
            className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-parchment-light border border-sepia rounded-2xl shadow-[0_8px_40px_rgba(139,119,86,0.2)] w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col pointer-events-auto">
              {/* Header */}
              <div className="p-5 border-b border-sepia/40 flex justify-between items-center">
                <h2 className="text-xl font-display font-black text-navy tracking-tight">
                  COMO JUGAR
                </h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-parchment-dark text-ink/40 hover:bg-sepia hover:text-navy flex items-center justify-center transition-colors font-display"
                >
                  &times;
                </button>
              </div>

              {/* Content */}
              <div className="p-5 overflow-y-auto space-y-6 custom-scrollbar">
                <section>
                  <div className="bg-gold/10 border border-gold/30 rounded-xl p-4 mb-4">
                    <p className="text-navy text-sm font-body text-center">
                      <b className="font-display">OBJETIVO:</b> Adivina la comuna secreta. <br />
                      Desbloquea la brujula acertando Region y Provincia.
                    </p>
                  </div>
                </section>

                <section>
                  <div className="bg-terracotta/10 border border-terracotta/30 rounded-xl p-4">
                    <p className="text-navy text-sm font-body text-center">
                      <b className="font-display">6 INTENTOS</b> para descubrir la comuna. <br />
                      Las pistas cuestan intentos (1, 2, 2). Maximo 3 pistas.
                    </p>
                  </div>
                </section>

                <section className="space-y-3">
                  <h3 className="text-xs font-display font-bold text-ink/40 uppercase tracking-widest mb-4">
                    Los 5 Indicadores
                  </h3>

                  <CheckExplanation
                    numeral="I"
                    title="Region"
                    desc="Indica si la comuna pertenece a la misma region."
                  />
                  <CheckExplanation
                    numeral="II"
                    title="Provincia"
                    desc="Indica si pertenece a la misma provincia. Clave para activar la brujula."
                  />
                  <CheckExplanation
                    numeral="III"
                    title="Poblacion"
                    desc="Si ves un (+), la comuna oculta tiene MAS habitantes. Si ves un (-), tiene MENOS."
                  />
                  <CheckExplanation
                    numeral="IV"
                    title="Densidad"
                    desc="Densidad poblacional (hab/km²). Si ves (+), la comuna oculta es MAS densa. Si ves (-), es MENOS densa."
                  />
                  <CheckExplanation
                    numeral="V"
                    title="Capital"
                    desc="Te dice si coincide el estatus de Capital Regional o Provincial."
                  />
                </section>

                <section className="space-y-3">
                  <h3 className="text-xs font-display font-bold text-ink/40 uppercase tracking-widest mb-4">
                    Sistema de Pistas
                  </h3>

                  <CheckExplanation
                    numeral="I"
                    title="Zona Geografica (1 intento)"
                    desc="Revela la zona geografica: Norte Grande, Norte Chico, Central, Centro-Sur, Sur o Austral."
                  />
                  <CheckExplanation
                    numeral="II"
                    title="Region (2 intentos)"
                    desc="Revela la region de la comuna secreta."
                  />
                  <CheckExplanation
                    numeral="III"
                    title="Provincia (2 intentos)"
                    desc="Revela la provincia de la comuna secreta."
                  />
                </section>

                <section>
                  <div className="bg-terracotta/10 border border-terracotta/30 rounded-xl p-4 mb-4">
                    <p className="text-navy text-sm font-body text-center">
                      <b className="font-display">PENALIZACION:</b> Si tu intento queda a mas de <b>1.000 km</b>, consume <b>2 intentos</b> en vez de 1.
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="text-xs font-display font-bold text-ink/40 uppercase tracking-widest mb-3">
                    Escala de Distancia
                  </h3>
                  <div className="grid grid-cols-5 gap-1 text-[10px] text-center font-mono font-bold">
                    <div className="bg-sepia/40 text-ink/50 py-1.5 rounded border border-sepia/40">
                      &gt;500km
                    </div>
                    <div className="bg-navy/20 text-navy py-1.5 rounded border border-navy/30">
                      &gt;200km
                    </div>
                    <div className="bg-gold/40 text-navy py-1.5 rounded border border-gold/60">
                      &gt;80km
                    </div>
                    <div className="bg-gold text-ink py-1.5 rounded border border-gold">
                      &gt;20km
                    </div>
                    <div className="bg-terracotta text-parchment-light py-1.5 rounded border border-terracotta">
                      Cerca
                    </div>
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
