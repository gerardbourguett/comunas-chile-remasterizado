import type { Comuna } from "../types";
import { getDensity, getDensityLevel } from "../utils/geography";
import { motion } from "framer-motion";
import clsx from "clsx";

interface ComunaInfoCardProps {
  target: Comuna;
  accent: "forest" | "terracotta";
}

export const ComunaInfoCard = ({ target, accent }: ComunaInfoCardProps) => {
  const isForest = accent === "forest";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className={clsx(
        "border rounded-xl p-4",
        isForest ? "bg-forest/5 border-forest/20" : "bg-terracotta/5 border-terracotta/20"
      )}
    >
      <div
        className={clsx(
          "text-xs font-display font-bold uppercase tracking-wider mb-2 flex items-center gap-2",
          isForest ? "text-forest" : "text-terracotta"
        )}
      >
        <span className="stamp-check stamp-correct w-5 h-5 text-[10px]" style={{ borderColor: 'currentColor', color: 'currentColor', background: 'transparent' }}>i</span>
        Datos de {target.nombre}
      </div>
      <div className="space-y-2 text-sm font-body text-navy/80">
        <div className="flex justify-between">
          <span className="text-ink/50">Region:</span>
          <span className="font-medium">{target.regionShow}</span>
        </div>
        {target.provinciaShow && (
          <div className="flex justify-between">
            <span className="text-ink/50">Provincia:</span>
            <span className="font-medium">{target.provinciaShow}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-ink/50">Poblacion:</span>
          <span className="font-mono font-bold">
            {target.poblacion?.toLocaleString("es-CL")} hab.
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink/50">Densidad:</span>
          <span className="font-mono font-bold">
            {Math.round(getDensity(target))} hab/km² ({getDensityLevel(target)})
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink/50">Capital Regional:</span>
          <span className="font-medium">
            {target.code.endsWith("01") ? "Si" : "No"}
          </span>
        </div>
      </div>

      {/* Enriched data */}
      {(target.personaje || target.hecho || target.dato_curioso) && (
        <div className="mt-3 pt-3 border-t border-current/10 space-y-2 text-sm font-body text-navy/80">
          {target.personaje && (
            <div>
              <span className="text-ink/50 text-xs uppercase font-display font-bold tracking-wider">Personaje:</span>
              <p className="mt-0.5">{target.personaje}</p>
            </div>
          )}
          {target.hecho && (
            <div>
              <span className="text-ink/50 text-xs uppercase font-display font-bold tracking-wider">Hecho historico:</span>
              <p className="mt-0.5">{target.hecho}</p>
            </div>
          )}
          {target.dato_curioso && (
            <div>
              <span className="text-ink/50 text-xs uppercase font-display font-bold tracking-wider">Dato curioso:</span>
              <p className="mt-0.5">{target.dato_curioso}</p>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
