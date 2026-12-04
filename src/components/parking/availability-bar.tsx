import type { LocationAvailability } from "@/lib/types";
import { cn } from "@/lib/cn";

export function AvailabilityBar({ a, className }: { a: LocationAvailability; className?: string }) {
  const pct = (n: number) => `${(n / Math.max(a.total, 1)) * 100}%`;
  return (
    <div
      className={cn("flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100", className)}
      role="img"
      aria-label={`Slobodno ${a.available}, rezervisano ${a.reserved}, zauzeto ${a.occupied} od ${a.total}`}
    >
      <span className="bg-ok" style={{ width: pct(a.available) }} />
      <span className="bg-warn" style={{ width: pct(a.reserved) }} />
      <span className="bg-danger" style={{ width: pct(a.occupied) }} />
    </div>
  );
}

export function AvailabilityBadge({ available, total }: { available: number; total: number }) {
  const tone =
    available === 0
      ? "bg-danger-50 text-danger"
      : available / total < 0.2
        ? "bg-warn-50 text-amber-700"
        : "bg-ok-50 text-ok";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 text-xs font-medium", tone)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {available === 0 ? "Popunjeno" : `${available} slobodno`}
    </span>
  );
}

export function DemoBadge() {
  return (
    <span
      className="inline-flex items-center rounded-sm border border-dashed border-slate-300 px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-muted"
      title="Demonstraciona lokacija — nije stvaran parking objekat"
    >
      Demo
    </span>
  );
}
