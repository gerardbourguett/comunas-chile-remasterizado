import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  delay: number;
  symbol: string;
  color: string;
}

const symbols = ["✦", "❋", "✺", "✹", "※", "⁕"];
const colors = [
  "text-gold",
  "text-terracotta",
  "text-forest",
  "text-navy",
  "text-sepia",
];

export const VintageConfetti = ({ trigger }: { trigger: boolean }) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (trigger) {
      const newPieces: ConfettiPiece[] = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100 - 50,
        y: -20,
        rotation: Math.random() * 360,
        delay: Math.random() * 0.3,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
      setPieces(newPieces);

      // Clear after animation
      setTimeout(() => setPieces([]), 2000);
    }
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {pieces.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{
            x: `calc(50vw + ${piece.x}px)`,
            y: piece.y,
            rotate: piece.rotation,
            opacity: 1,
          }}
          animate={{
            y: "110vh",
            rotate: piece.rotation + 360,
            opacity: [1, 1, 0.5, 0],
          }}
          transition={{
            duration: 1.5 + Math.random() * 0.5,
            delay: piece.delay,
            ease: "easeIn",
          }}
          className={`absolute text-2xl ${piece.color}`}
        >
          {piece.symbol}
        </motion.div>
      ))}
    </div>
  );
};
