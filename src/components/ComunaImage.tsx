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
    // The comunas folder is now in public/comunas
    // Each comuna has a folder named by its code, containing vector.svg
    setSrc(`/comunas/${code}/vector.svg`);
  }, [code]);

  return (
    <div className={`relative ${className}`}>
      {src && (
        <motion.img
          src={src}
          alt={alt || `Comuna ${code}`}
          className="w-full h-full object-contain drop-shadow-lg"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        />
      )}
    </div>
  );
};
