"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, AlertCircle, Loader2, X } from "lucide-react";

type ToastType = "success" | "error" | "loading";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    loading: (message: string) => string;
    dismiss: (id: string) => void;
    promise: <T>(
      promise: Promise<T>,
      { loading, success, error }: { loading: string; success: (data: T) => string; error: string }
    ) => Promise<T>;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: ToastType) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    if (type !== "loading") {
      setTimeout(() => dismiss(id), 4000);
    }
    return id;
  }, [dismiss]);

  const toast = {
    success: (msg: string) => addToast(msg, "success"),
    error: (msg: string) => addToast(msg, "error"),
    loading: (msg: string) => addToast(msg, "loading"),
    dismiss,
    promise: async <T,>(
      promise: Promise<T>,
      { loading, success, error }: { loading: string; success: (data: T) => string; error: string }
    ) => {
      const id = addToast(loading, "loading");
      try {
        const result = await promise;
        dismiss(id);
        addToast(success(result), "success");
        return result;
      } catch (err) {
        dismiss(id);
        addToast(error, "error");
        throw err;
      }
    },
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex flex-col gap-2">
        <AnimatePresence mode="popLayout">
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              role={t.type === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              layout
              className="pointer-events-auto flex w-80 items-start gap-3 rounded-xl border border-line bg-surface p-3 pl-4 text-ink shadow-float"
            >
              <span className="flex h-6 items-center">
                {t.type === "success" && <Check className="text-positive" size={16} strokeWidth={1.5} />}
                {t.type === "error" && <AlertCircle className="text-negative" size={16} strokeWidth={1.5} />}
                {t.type === "loading" && <Loader2 className="animate-spin text-ink-3" size={16} strokeWidth={1.5} />}
              </span>
              <p className="flex-1 text-sm leading-6">{t.message}</p>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="flex size-6 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-raised hover:text-ink"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context.toast;
}
