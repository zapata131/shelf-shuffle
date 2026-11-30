"use client";

import { useEffect, useRef, useState } from "react";
import { X, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/i18n";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUsername: string;
  onUpdate: (newUsername: string) => Promise<void>;
}

function SettingsDialog({
  onClose,
  currentUsername,
  onUpdate,
}: Omit<SettingsModalProps, "isOpen">) {
  const { t } = useTranslation();
  const [username, setUsername] = useState(currentUsername);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || username === currentUsername) return;

    setLoading(true);
    try {
      await onUpdate(username);
      setSuccess(true);
      closeTimerRef.current = setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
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
        aria-labelledby="settings-title"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-float"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id="settings-title" className="text-lg font-medium text-ink">{t.settings.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 flex size-8 items-center justify-center rounded-lg text-ink-3 transition-colors hover:bg-raised hover:text-ink"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="settings-bgg-username" className="block text-sm text-ink">
              {t.settings.bgg_label}
            </label>
            <input
              id="settings-bgg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t.dashboard.username_placeholder}
              disabled={loading || success}
              className="field"
            />
            <p className="text-xs text-ink-3">{t.settings.bgg_desc}</p>
          </div>

          <button
            type="submit"
            disabled={loading || success || !username || username === currentUsername}
            className="btn btn-ink w-full"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} strokeWidth={1.5} />
            ) : success ? (
              <>
                <Check size={16} strokeWidth={1.5} />
                {t.settings.updated}
              </>
            ) : (
              t.settings.update_button
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

export function SettingsModal({ isOpen, onClose, currentUsername, onUpdate }: SettingsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <SettingsDialog
          onClose={onClose}
          currentUsername={currentUsername}
          onUpdate={onUpdate}
        />
      )}
    </AnimatePresence>
  );
}
