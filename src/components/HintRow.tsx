import type { Hint } from "../types";
import { motion } from "framer-motion";

interface HintRowProps {
  hint: Hint;
}

export const HintRow = ({ hint }: HintRowProps) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gold/10 rounded-xl border border-gold/40 shadow-[0_2px_8px_rgba(139,119,86,0.1)] mb-2 overflow-hidden"
    >
      <div className="flex items-center justify-between px-3 md:px-4 py-2.5 md:py-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] md:text-xs text-gold uppercase font-display font-bold tracking-widest">
            Pista: {hint.label}
          </span>
          <span className="text-[9px] md:text-[10px] text-gold/60 font-mono">
            ({hint.cost} {hint.cost === 1 ? "intento" : "intentos"})
          </span>
        </div>
        <span className="font-display font-bold text-navy text-sm md:text-base">
          {hint.value}
        </span>
      </div>
    </motion.div>
  );
};
