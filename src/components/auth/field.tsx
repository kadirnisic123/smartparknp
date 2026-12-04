"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
}

export function Field({ label, error, id, type, className, ...rest }: FieldProps) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={isPw && show ? "text" : type}
          className={cn("input", isPw && "pr-10", error && "border-danger")}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          {...rest}
        />
        {isPw && (
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-muted hover:text-ink" aria-label={show ? "Sakrij lozinku" : "Prikaži lozinku"}>
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

export function LaunchNotice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="sp-in rounded-md border border-brand/30 bg-brand-50 p-4 text-sm text-navy">
      {children}
    </div>
  );
}
