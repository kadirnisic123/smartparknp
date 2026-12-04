import Link from "next/link";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("h-7 w-7", className)}>
      <rect width="32" height="32" rx="7" fill="#004C97" />
      <path d="M11 24V8h6.2a5 5 0 0 1 0 10H11" fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="22.5" cy="23.5" r="3" fill="#00AEEF" />
    </svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Smart Park — početna">
      <LogoMark />
      <span className={cn("font-[family-name:var(--font-heading)] text-base font-bold tracking-tight", inverted ? "text-white" : "text-navy")}>
        Smart Park
      </span>
    </Link>
  );
}
