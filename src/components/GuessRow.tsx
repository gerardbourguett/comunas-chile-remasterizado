import type { Guess } from "../types";
import { motion } from "framer-motion";
import clsx from "clsx";

interface GuessRowProps {
  guess: Guess;
}

const getTempColor = (temp: string) => {
  switch (temp) {
    case "burning":
      return "bg-red-500 text-white border-red-400";
    case "hot":
      return "bg-orange-500 text-white border-orange-400";
    case "warm":
      return "bg-yellow-500 text-yellow-900 border-yellow-400";
    case "cold":
      return "bg-sky-400 text-white border-sky-300";
    case "frozen":
      return "bg-slate-600 text-slate-300 border-slate-500";
    default:
      return "bg-slate-700 text-slate-300";
  }
};

const CheckIcon = ({
  status,
  label,
  value,
  subLabel,
}: {
  status: boolean | "higher" | "lower" | "equal";
  label: string;
  value?: string;
  subLabel?: string;
}) => {
  let icon = "❌";
  let color = "text-red-400";

  if (status === true || status === "equal") {
    icon = "✅";
    color = "text-emerald-400";
  } else if (status === "higher") {
    icon = "⬆️";
    color = "text-yellow-400";
  } else if (status === "lower") {
    icon = "⬇️";
    color = "text-yellow-400";
  }

  return (
    <div className="flex flex-col items-center justify-center p-0.5 md:p-1 bg-slate-900/50 rounded-md border border-slate-700 w-full h-full min-h-[50px] md:min-h-[60px]">
      <div className="text-[8px] md:text-xs text-slate-400 uppercase font-bold tracking-wider mb-0 md:mb-0.5 truncate max-w-full">
        {label}
      </div>
      <div className="text-sm md:text-lg">{icon}</div>
      {value && (
        <div
          className={clsx(
            "text-[8px] md:text-[10px] font-mono leading-tight text-center mt-0.5 md:mt-1 truncate max-w-full px-0.5",
            color
          )}
        >
          {value}
        </div>
      )}
      {subLabel && (
        <div className="text-[7px] md:text-[9px] text-slate-500 text-center leading-none mt-0.5 hidden sm:block">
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
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-slate-900/30 backdrop-blur-sm rounded-xl border border-white/5 shadow-lg mb-2 overflow-hidden hover:border-white/10 transition-colors"
    >
      <div className="flex items-center gap-2 p-2 md:p-3 border-b border-white/5 bg-slate-800/20">
        <div className="flex-1 min-w-0">
          <div className="font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-slate-300 truncate text-left text-base md:text-lg tracking-tight">
            {guess.comuna.nombre}
          </div>
          <div className="text-[9px] md:text-[10px] text-slate-500 truncate text-left font-bold tracking-wider uppercase">
            {guess.comuna.provinciaShow
              ? `${guess.comuna.provinciaShow}, `
              : ""}
            {guess.comuna.regionShow}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <div
            className={clsx(
              "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-black shadow-lg border backdrop-blur-md",
              tempClass
            )}
          >
            {Math.round(guess.distance)} km
          </div>
        </div>
      </div>

      {/* 5 Checks Grid */}
      <div className="grid grid-cols-5 gap-0.5 md:gap-1 p-1 md:p-2 bg-slate-950/20">
        <CheckIcon
          status={checks.region}
          label="Reg."
          value={checks.region ? "IGUAL" : "DIST."}
        />
        <CheckIcon
          status={checks.province}
          label="Prov."
          value={checks.province ? "IGUAL" : "DIST."}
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
        />
        <CheckIcon
          status={checks.idh}
          label="IDH"
          value={
            guess.comuna.idh ? guess.comuna.idh.substring(0, 4) + ".." : "?"
          }
        />
        <CheckIcon
          status={checks.capital}
          label="Cap."
          value={checks.capital ? "SI" : "NO"}
          subLabel={guess.comuna.code.endsWith("01") ? "CAP." : "NO"}
        />
      </div>

      {/* Conditional Direction/GPS */}
      {showDirection ? (
        <div className="bg-emerald-500/10 text-emerald-400 text-[9px] md:text-[10px] py-1 md:py-1.5 text-center border-t border-emerald-500/20 font-black tracking-[0.1em] md:tracking-[0.2em] flex items-center justify-center gap-1 md:gap-2 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]">
          📡 GPS: {direction} RUMBO {distance === 0 ? "LLEGADA" : "DESTINO"}
        </div>
      ) : (
        <div className="bg-slate-950/40 text-slate-700 text-[8px] md:text-[9px] py-0.5 md:py-1 text-center border-t border-white/5 font-bold tracking-wider uppercase">
          🔒 GPS Bloqueado • Mejora precisión
        </div>
      )}
    </motion.div>
  );
};
