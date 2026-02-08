import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";

interface UserMenuProps {
  onOpenAuth: () => void;
  onOpenStats: () => void;
}

export const UserMenu = ({ onOpenAuth, onOpenStats }: UserMenuProps) => {
  const { user, profile, signOut, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onOpenAuth}
        className="px-3 py-1.5 bg-gold/20 hover:bg-gold/30 border-2 border-gold/50 hover:border-gold rounded-lg text-xs font-display font-bold text-navy hover:text-gold transition-all shadow-sm"
      >
        ENTRAR
      </motion.button>
    );
  }

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-parchment-dark hover:bg-sepia border-2 border-sepia hover:border-gold rounded-lg transition-all shadow-sm"
      >
        <div className="w-6 h-6 rounded-full bg-navy text-parchment-light flex items-center justify-center font-display font-bold text-sm">
          {profile?.username?.[0]?.toUpperCase() || "E"}
        </div>
        <span className="text-xs font-display font-bold text-navy hidden md:block">
          {profile?.username || "Explorador"}
        </span>
        <span className="text-xs text-navy">▼</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-2 w-56 bg-parchment-light border-2 border-sepia rounded-xl shadow-[0_8px_24px_rgba(139,119,86,0.2)] overflow-hidden z-50"
            >
              <div className="p-3 border-b border-sepia/30 bg-parchment-dark/30">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-navy text-parchment-light flex items-center justify-center font-display font-bold text-lg">
                    {profile?.username?.[0]?.toUpperCase() || "E"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-navy text-sm truncate">
                      {profile?.username}
                    </div>
                    <div className="text-[10px] text-ink/50 truncate font-body">
                      {user?.email}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-1">
                <button
                  onClick={() => {
                    onOpenStats();
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gold/10 text-navy hover:text-gold transition-colors font-body text-sm flex items-center gap-2"
                >
                  <span>📊</span>
                  <span>Ver Estadísticas</span>
                </button>

                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-terracotta/10 text-terracotta transition-colors font-body text-sm flex items-center gap-2"
                >
                  <span>🚪</span>
                  <span>Cerrar Sesión</span>
                </button>
              </div>

              <div className="p-2 border-t border-sepia/30 bg-parchment-dark/20">
                <div className="text-[10px] text-ink/40 text-center font-body italic">
                  Explorador desde {new Date(user?.created_at || "").toLocaleDateString("es-CL")}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
