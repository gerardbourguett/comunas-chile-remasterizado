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
            aria-label="Buscar comuna"
            className="w-full bg-parchment border-2 border-sepia rounded-xl py-3 md:py-4 px-4 md:px-5 text-base md:text-lg text-navy placeholder-ink/30 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-body italic shadow-[inset_0_2px_4px_rgba(139,119,86,0.1)] hover:border-gold/50 hover:shadow-[inset_0_2px_6px_rgba(196,148,58,0.1)]"
            value={query}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setQuery(event.target.value)
            }
            placeholder="Escribe una comuna..."
            autoComplete="off"
          />
          {query && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-gold rounded-full"
            />
          )}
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
              {filteredComunas.map((comuna, index) => (
                <Combobox.Option
                  key={comuna.code}
                  value={comuna}
                  as={motion.li}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={({ active }) =>
                    clsx(
                      "cursor-pointer select-none py-3 px-5 transition-all border-b border-sepia/30 last:border-none relative",
                      active
                        ? "bg-gold/10 text-terracotta pl-7"
                        : "text-navy"
                    )
                  }
                >
                  {({ active }) => (
                    <>
                      {active && (
                        <motion.span
                          layoutId="active-indicator"
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gold"
                        >
                          ›
                        </motion.span>
                      )}
                      <span className="font-display font-bold block">{comuna.nombre}</span>
                      <span className="text-[10px] text-ink/60 font-body uppercase tracking-wider">
                        {comuna.regionShow}
                      </span>
                    </>
                  )}
                </Combobox.Option>
              ))}
            </Combobox.Options>
          )}
          {query.length >= 2 && filteredComunas.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-50 w-full mt-2 bg-parchment-light border border-sepia/60 rounded-xl shadow-[0_4px_16px_rgba(139,119,86,0.1)] py-4 px-5 text-center"
            >
              <p className="text-sm text-ink/50 font-body italic">
                No se encontraron comunas con "{query}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </Combobox>
    </div>
  );
};
