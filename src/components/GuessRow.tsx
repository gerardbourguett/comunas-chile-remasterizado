import type { Guess } from "../types";
import { motion } from "framer-motion";
import clsx from "clsx";

interface GuessRowProps {
  guess: Guess;
}

const getTempColor = (temp: string) => {
  switch (temp) {
    case "burning":
      return "bg-terracotta text-parchment-light border-terracotta";
    case "hot":
      return "bg-gold text-ink border-gold";
    case "warm":
      return "bg-gold/40 text-navy border-gold/60";
    case "cold":
      return "bg-navy/20 text-navy border-navy/30";
    case "frozen":
      return "bg-sepia/40 text-ink/50 border-sepia";
    default:
      return "bg-sepia/30 text-ink/50";
  }
};

const CheckIcon = ({
  status,
  label,
  value,
  subLabel,
  delay = 0,
}: {
  status: boolean | "higher" | "lower" | "equal";
  label: string;
  value?: string;
  subLabel?: string;
  delay?: number;
}) => {
  let icon = "\u2717"; // ✗
  let stampClass = "stamp-wrong";
  let valueColor = "text-terracotta";

  if (status === true || status === "equal") {
    icon = "\u2713"; // ✓
    stampClass = "stamp-correct";
    valueColor = "text-forest";
  } else if (status === "higher") {
    icon = "\u25B2"; // ▲
    stampClass = "stamp-partial";
    valueColor = "text-gold";
  } else if (status === "lower") {
    icon = "\u25BC"; // ▼
    stampClass = "stamp-partial";
    valueColor = "text-gold";
  }

  return (
    <div className="flex flex-col items-center justify-center p-0.5 md:p-1 bg-parchment/60 rounded-md border border-sepia/40 w-full h-full min-h-[50px] md:min-h-[60px]">
      <div className="text-[8px] md:text-xs text-ink/40 uppercase font-display font-bold tracking-wider mb-0 md:mb-0.5 truncate max-w-full">
        {label}
      </div>
      <motion.div
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: -3 }}
        transition={{
          delay,
          type: "spring",
          stiffness: 200,
          damping: 12,
        }}
        className={clsx("stamp-check", stampClass)}
      >
        {icon}
      </motion.div>
      {value && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2 }}
          className={clsx(
            "text-[8px] md:text-[10px] font-mono leading-tight text-center mt-0.5 md:mt-1 truncate max-w-full px-0.5",
            valueColor
          )}
        >
          {value}
        </motion.div>
      )}
      {subLabel && (
        <div className="text-[7px] md:text-[9px] text-ink/50 text-center leading-none mt-0.5 hidden sm:block font-body">
          {subLabel}
        </div>
      )}
    </div>
  );
};

export const GuessRow = ({ guess }: GuessRowProps) => {
  const tempClass = getTempColor(guess.temperature);
  const { checks, showDirection, distance, direction } = guess;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ scale: 1.01 }}
      className="bg-parchment rounded-xl border border-sepia/60 shadow-[0_2px_8px_rgba(139,119,86,0.1)] mb-2 overflow-hidden hover:border-gold/60 hover:shadow-[0_4px_12px_rgba(196,148,58,0.15)] transition-all cursor-default"
    >
      <div className="flex items-center gap-2 p-2 md:p-3 border-b border-sepia/30 bg-parchment-dark/30">
        <div className="flex-1 min-w-0">
          <div className="font-display font-black text-navy truncate text-left text-base md:text-lg tracking-tight">
            {guess.comuna.nombre}
          </div>
          <div className="text-[9px] md:text-[10px] text-ink/40 truncate text-left font-body tracking-wider uppercase">
            {guess.comuna.provinciaShow
              ? `${guess.comuna.provinciaShow}, `
              : ""}
            {guess.comuna.regionShow}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <motion.div
            animate={
              guess.temperature === "burning"
                ? { scale: [1, 1.1, 1] }
                : {}
            }
            transition={{
              duration: 0.6,
              repeat: guess.temperature === "burning" ? Infinity : 0,
              repeatDelay: 0.4,
            }}
            className={clsx(
              "px-2 md:px-3 py-0.5 md:py-1 rounded text-[10px] md:text-xs font-mono font-bold shadow-sm border",
              tempClass
            )}
          >
            {Math.round(guess.distance)} km
          </motion.div>
        </div>
      </div>

      {/* 5 Checks Grid */}
      <div className="grid grid-cols-5 gap-0.5 md:gap-1 p-1 md:p-2 bg-parchment-dark/20">
        <CheckIcon
          status={checks.region}
          label="Reg."
          value={checks.region ? "IGUAL" : "DIST."}
          delay={0.1}
        />
        <CheckIcon
          status={checks.province}
          label="Prov."
          value={checks.province ? "IGUAL" : "DIST."}
          delay={0.2}
        />
        <CheckIcon
          status={checks.population}
          label="Pobl."
          value={
            checks.population === "higher"
              ? "+"
              : checks.population === "lower"
                ? "-"
                : "="
          }
          subLabel="TARGET"
          delay={0.3}
        />
        <CheckIcon
          status={checks.density}
          label="Dens."
          value={
            checks.density === "higher"
              ? "+"
              : checks.density === "lower"
                ? "-"
                : "="
          }
          subLabel="TARGET"
          delay={0.4}
        />
        <CheckIcon
          status={checks.capital}
          label="Cap."
          value={checks.capital ? "SI" : "NO"}
          subLabel={guess.comuna.code.endsWith("01") ? "CAP." : "NO"}
          delay={0.5}
        />
      </div>

      {/* Conditional Direction/GPS */}
      {/* Distance penalty indicator */}
      {guess.cost > 1 && (
        <div className="bg-terracotta/10 text-terracotta text-[8px] md:text-[9px] py-0.5 md:py-1 text-center border-t border-terracotta/20 font-display font-bold tracking-wider">
          EXPEDICION LEJANA — doble costo de intento
        </div>
      )}

      {showDirection ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: 0.6,
            duration: 0.5,
            type: "spring",
            stiffness: 150,
          }}
          className="bg-forest/10 text-forest text-[9px] md:text-[10px] py-1 md:py-1.5 text-center border-t border-forest/20 font-display font-bold tracking-[0.1em] md:tracking-[0.2em] flex items-center justify-center gap-1 md:gap-2 relative overflow-hidden"
        >
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-forest/20 to-transparent"
          />
          <span className="relative z-10">
            BRUJULA: {direction} RUMBO {distance === 0 ? "LLEGADA" : "DESTINO"}
          </span>
        </motion.div>
      ) : (
        <div className="bg-parchment-dark/40 text-ink/50 text-[8px] md:text-[9px] py-0.5 md:py-1 text-center border-t border-sepia/20 font-body italic tracking-wider">
          Brujula bloqueada — mejora precision
        </div>
      )}
    </motion.div>
  );
};
