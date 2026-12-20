"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3800);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div className="fixed right-4 bottom-4 left-4 z-[60] flex justify-center sm:left-auto sm:justify-end">
      <div
        role="status"
        className={`flex max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg animate-slide-up ${
          isSuccess
            ? "border-kraft-300 bg-surface text-ink"
            : "border-borravino-300 bg-borravino-800 text-white"
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-borravino-700" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 text-kraft-200" />
        )}
        <span className="leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={onDismiss}
          className={`ml-1 rounded-full p-1 transition-colors ${
            isSuccess
              ? "text-ink-muted hover:bg-kraft-100"
              : "text-white/80 hover:bg-white/10"
          }`}
          aria-label="Cerrar notificación"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
