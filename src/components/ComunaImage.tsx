import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface ComunaImageProps {
  code: string;
  className?: string;
  alt?: string;
}

export const ComunaImage = ({ code, className, alt }: ComunaImageProps) => {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    setSrc(`/comunas/${code}/vector.svg`);
  }, [code]);

  return (
    <div className={`relative ${className}`}>
      {/* Vintage frame with decorative corners */}
      <div className="absolute inset-[-8px] vintage-frame border-sepia pointer-events-none" />

      {/* Aged paper background */}
      <div className="absolute inset-0 bg-parchment-dark/30 rounded-sm" />

      {src && (
        <motion.img
          src={src}
          alt={alt || `Comuna ${code}`}
          className="w-full h-full object-contain"
          style={{
            filter: "sepia(0.1) contrast(1.05) drop-shadow(0 4px 12px rgba(139,119,86,0.3))",
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        />
      )}
    </div>
  );
};
