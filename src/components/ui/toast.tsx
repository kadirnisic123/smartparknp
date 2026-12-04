"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleCheck, Info, X } from "lucide-react";

export interface ToastMsg {
  id: number;
  tone: "success" | "info";
  text: string;
}

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const push = useCallback((text: string, tone: ToastMsg["tone"] = "success") => {
    setToasts((t) => [...t, { id: Date.now() + Math.random(), tone, text }]);
  }, []);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  return { toasts, push, dismiss };
}

function ToastItem({ t, onDismiss }: { t: ToastMsg; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const id = setTimeout(() => onDismiss(t.id), 4500);
    return () => clearTimeout(id);
  }, [t.id, onDismiss]);
  const Icon = t.tone === "success" ? CircleCheck : Info;
  return (
    <div className="sp-in pointer-events-auto flex items-start gap-3 rounded-md border border-line bg-surface px-4 py-3 text-sm shadow-[var(--shadow-panel)]">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${t.tone === "success" ? "text-ok" : "text-brand"}`} />
      <p className="flex-1">{t.text}</p>
      <button type="button" onClick={() => onDismiss(t.id)} aria-label="Zatvori obaveštenje" className="text-muted hover:text-ink">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Toasts({ toasts, dismiss }: { toasts: ToastMsg[]; dismiss: (id: number) => void }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[2000] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} t={t} onDismiss={dismiss} />
      ))}
    </div>
  );
}
