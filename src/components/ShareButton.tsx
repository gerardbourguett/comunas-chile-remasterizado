import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { copyToClipboard } from "../utils/share";

interface ShareButtonProps {
  shareText: string;
  className?: string;
}

export const ShareButton = ({ shareText, className = "" }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const success = await copyToClipboard(shareText);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleShare}
        className={`w-full px-6 py-3 bg-gold/20 hover:bg-gold/30 border-2 border-gold text-navy font-display font-bold rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 ${className}`}
      >
        <span className="text-lg">📋</span>
        <span>COMPARTIR RESULTADO</span>
      </button>

      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 bg-forest text-parchment-light px-4 py-2 rounded-lg font-body text-sm font-bold shadow-lg whitespace-nowrap"
          >
            ✓ Copiado al portapapeles
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
