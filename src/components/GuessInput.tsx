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
          .slice(0, 5);
  }, [query, comunas]);

  return (
    <div className="w-full relative">
      <Combobox
        value={null}
        onChange={(comuna: Comuna | null) => {
          if (comuna) {
            onGuess(comuna);
            setQuery("");
          }
        }}
        disabled={disabled}
      >
        <div className="relative">
          <Combobox.Input
            className="w-full bg-parchment border border-sepia rounded-xl py-3 md:py-4 px-4 md:px-5 text-base md:text-lg text-navy placeholder-ink/30 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all font-body italic shadow-[inset_0_2px_4px_rgba(139,119,86,0.1)]"
            value={query}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setQuery(event.target.value)
            }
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
              className="absolute z-50 w-full mt-2 bg-parchment-light border border-sepia rounded-xl shadow-[0_4px_16px_rgba(139,119,86,0.15)] overflow-hidden py-1 max-h-60 overflow-y-auto"
            >
              {filteredComunas.map((comuna) => (
                <Combobox.Option
                  key={comuna.code}
                  value={comuna}
                  className={({ active }) =>
                    clsx(
                      "cursor-pointer select-none py-3 px-5 transition-colors border-b border-sepia/30 last:border-none",
                      active
                        ? "bg-gold/10 text-terracotta"
                        : "text-navy"
                    )
                  }
                >
                  <span className="font-display font-bold block">{comuna.nombre}</span>
                  <span className="text-[10px] text-ink/40 font-body uppercase tracking-wider">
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
