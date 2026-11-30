"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "@/lib/i18n";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Authentication Modal supporting Email/Password and Google OAuth.
 */
export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/30"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-float"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 id="auth-title" className="text-lg font-medium text-ink">
                  {isLogin ? t.auth.welcome : t.auth.join}
                </h2>
                <p className="text-sm text-ink-3">{isLogin ? t.auth.sign_in_desc : t.auth.sign_up_desc}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mr-2 -mt-1 flex size-8 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-raised hover:text-ink"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <button type="button" onClick={handleGoogleLogin} className="btn btn-quiet w-full">
              {t.auth.google_button}
            </button>

            <div className="my-4 flex items-center gap-3 text-xs text-ink-3">
              <span className="h-px flex-1 bg-line" />
              {t.auth.or}
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="auth-email" className="block text-sm text-ink">{t.auth.email_label}</label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="auth-password" className="block text-sm text-ink">{t.auth.password_label}</label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-negative">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn btn-ink w-full">
                {loading && <Loader2 className="animate-spin" size={16} strokeWidth={1.5} />}
                {isLogin ? t.auth.sign_in_button : t.auth.register_button}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-3">
              {isLogin ? t.auth.new_to_app : t.auth.already_have_account}{" "}
              <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-ink underline underline-offset-2">
                {isLogin ? t.auth.sign_up_button : t.auth.sign_in_button}
              </button>
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
