"use client";

import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  onConfirm: () => void;
  onClose: () => void;
}

/** Accessible confirmation dialog built on the native <dialog> element (focus trap + Esc). */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel = "Odustani", tone = "default", onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(92vw,420px)] rounded-lg border border-line bg-surface p-0 text-ink shadow-[var(--shadow-panel)] backdrop:bg-navy/40"
    >
      <div className="p-5">
        <h2 className="text-base font-semibold">{title}</h2>
        <div className="mt-2 text-sm text-slate-600">{description}</div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line bg-canvas px-5 py-3">
        <button type="button" className="btn btn-outline btn-sm" onClick={onClose} autoFocus>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tone === "danger" ? "bg-danger text-white hover:bg-red-700" : "btn-primary"}`}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
