import { useState, useMemo, type ChangeEvent } from "react";
import { Combobox } from "@headlessui/react";
import type { Comuna } from "../types";
import clsx from "clsx";
import { motion, AnimatePresence } from "framer-motion";

interface GuessInputProps {
  onGuess: (comuna: Comuna) => void;
  disabled?: boolean;
  comunas: Comuna[];
}

export const GuessInput = ({ onGuess, disabled, comunas }: GuessInputProps) => {
  const [query, setQuery] = useState("");

  const filteredComunas = useMemo(() => {
    return query === ""
      ? []
      : comunas
          .filter((comuna) => {
            return comuna.nombre.toLowerCase().includes(query.toLowerCase());
          })
          .slice(0, 5); // Limit suggestions
  }, [query, comunas]);

  return (
    <div className="w-full relative">
      <Combobox
        onChange={(comuna: Comuna) => {
          if (comuna) {
            onGuess(comuna);
            setQuery("");
          }
        }}
        disabled={disabled}
      >
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition-opacity"></div>
          <Combobox.Input
            className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-600 rounded-xl py-3 md:py-4 px-4 md:px-5 text-base md:text-lg text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all font-light"
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setQuery(event.target.value)
            }
            displayValue={(comuna: Comuna) => comuna?.nombre}
            placeholder="Escribe una comuna..."
            autoComplete="off"
          />
        </div>

        <AnimatePresence>
          {filteredComunas.length > 0 && (
            <Combobox.Options
              as={motion.ul}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-50 w-full mt-2 bg-slate-900/90 backdrop-blur-2xl border border-slate-700/50 rounded-xl shadow-2xl overflow-hidden py-1 max-h-60 overflow-y-auto"
            >
              {filteredComunas.map((comuna) => (
                <Combobox.Option
                  key={comuna.code}
                  value={comuna}
                  className={({ active }) =>
                    clsx(
                      "cursor-pointer select-none py-3 px-5 transition-colors border-b border-white/5 last:border-none",
                      active
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "text-slate-300"
                    )
                  }
                >
                  <span className="font-bold block">{comuna.nombre}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                    {comuna.regionShow}
                  </span>
                </Combobox.Option>
              ))}
            </Combobox.Options>
          )}
        </AnimatePresence>
      </Combobox>
    </div>
  );
};
