import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "signin" | "signup";
}

export const AuthModal = ({
  isOpen,
  onClose,
  initialMode = "signin",
}: AuthModalProps) => {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth();

  // Reset form when modal reopens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      resetForm();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error.message);
        } else {
          onClose();
        }
      } else if (mode === "signup") {
        if (!username || username.length < 3) {
          setError("El nombre de usuario debe tener al menos 3 caracteres");
          return;
        }
        const { error } = await signUp(email, password, username);
        if (error) {
          setError(error.message);
        } else {
          setSuccess("¡Cuenta creada! Revisa tu email para confirmar.");
        }
      } else if (mode === "reset") {
        const { error } = await resetPassword(email);
        if (error) {
          setError(error.message);
        } else {
          setSuccess("Revisa tu email para restablecer tu contraseña");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setUsername("");
    setError(null);
    setSuccess(null);
  };

  const switchMode = (newMode: "signin" | "signup" | "reset") => {
    resetForm();
    setMode(newMode);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-parchment-light border border-sepia rounded-2xl p-6 shadow-[0_8px_40px_rgba(139,119,86,0.3)] relative vintage-frame"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-parchment-dark hover:bg-sepia border border-sepia text-navy hover:text-ink transition-all flex items-center justify-center"
            >
              <span className="font-display font-bold text-lg">&times;</span>
            </button>

            <div className="relative z-10">
              <h2 className="font-display text-3xl font-black text-navy mb-2 tracking-tight text-center">
                {mode === "signin" && "INICIAR EXPEDICION"}
                {mode === "signup" && "NUEVA CUENTA"}
                {mode === "reset" && "RESTABLECER CLAVE"}
              </h2>
              <div className="vintage-divider mb-6">
                <span className="text-ink/50 text-xs italic">
                  {mode === "signin" && "accede a tu registro"}
                  {mode === "signup" && "crea tu perfil de explorador"}
                  {mode === "reset" && "recupera tu acceso"}
                </span>
              </div>

              {/* Google OAuth Button */}
              {mode !== "reset" && (
                <div className="mb-6">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={async () => {
                      setError(null);
                      const { error } = await signInWithGoogle();
                      if (error) setError(error.message);
                    }}
                    disabled={loading}
                    className="w-full px-6 py-3.5 bg-parchment hover:bg-parchment-dark border-2 border-sepia hover:border-gold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      />
                    </svg>
                    <span className="font-display font-bold text-navy text-base">
                      Continuar con Google
                    </span>
                  </motion.button>

                  {/* Divider */}
                  <div className="flex items-center gap-4 my-5">
                    <div className="flex-1 h-px bg-sepia/40"></div>
                    <span className="text-xs text-ink/40 font-body italic">o con email</span>
                    <div className="flex-1 h-px bg-sepia/40"></div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div>
                    <label className="block text-xs font-display font-bold text-navy uppercase tracking-wider mb-2">
                      Nombre de Explorador
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="explorador_chileno"
                      className="w-full bg-parchment border-2 border-sepia rounded-xl py-3 px-4 text-base text-navy placeholder-ink/30 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-body shadow-[inset_0_2px_4px_rgba(139,119,86,0.1)]"
                      required
                      minLength={3}
                      maxLength={20}
                      disabled={loading}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-display font-bold text-navy uppercase tracking-wider mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    className="w-full bg-parchment border-2 border-sepia rounded-xl py-3 px-4 text-base text-navy placeholder-ink/30 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-body shadow-[inset_0_2px_4px_rgba(139,119,86,0.1)]"
                    required
                    disabled={loading}
                  />
                </div>

                {mode !== "reset" && (
                  <div>
                    <label className="block text-xs font-display font-bold text-navy uppercase tracking-wider mb-2">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-parchment border-2 border-sepia rounded-xl py-3 px-4 text-base text-navy placeholder-ink/30 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 transition-all font-body shadow-[inset_0_2px_4px_rgba(139,119,86,0.1)]"
                      required
                      minLength={6}
                      disabled={loading}
                    />
                  </div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-terracotta/10 border border-terracotta/30 rounded-lg text-sm text-terracotta font-body"
                  >
                    {error}
                  </motion.div>
                )}

                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-forest/10 border border-forest/30 rounded-lg text-sm text-forest font-body"
                  >
                    {success}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-6 py-4 bg-navy hover:bg-navy/90 text-parchment-light font-display font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 text-lg tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        ⏳
                      </motion.span>
                      Procesando...
                    </span>
                  ) : (
                    <>
                      {mode === "signin" && "ENTRAR"}
                      {mode === "signup" && "CREAR CUENTA"}
                      {mode === "reset" && "ENVIAR ENLACE"}
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 space-y-2 text-center">
                {mode === "signin" && (
                  <>
                    <button
                      onClick={() => switchMode("signup")}
                      className="text-sm text-navy hover:text-gold transition-colors font-body underline"
                    >
                      ¿No tienes cuenta? Crear una
                    </button>
                    <br />
                    <button
                      onClick={() => switchMode("reset")}
                      className="text-sm text-ink/60 hover:text-gold transition-colors font-body underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </>
                )}

                {mode === "signup" && (
                  <button
                    onClick={() => switchMode("signin")}
                    className="text-sm text-navy hover:text-gold transition-colors font-body underline"
                  >
                    ¿Ya tienes cuenta? Inicia sesión
                  </button>
                )}

                {mode === "reset" && (
                  <button
                    onClick={() => switchMode("signin")}
                    className="text-sm text-navy hover:text-gold transition-colors font-body underline"
                  >
                    Volver al inicio de sesión
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
