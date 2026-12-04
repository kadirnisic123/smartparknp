import Link from "next/link";
import { Logo } from "@/components/site/logo";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight text-navy">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-sm text-slate-600">{footer}</div>
        </div>
        <p className="text-xs text-muted">
          <Link href="/" className="hover:text-ink">← Nazad na početnu</Link>
        </p>
      </div>
      <div className="relative hidden overflow-hidden bg-navy lg:block">
        <svg viewBox="0 0 600 800" className="absolute inset-0 h-full w-full opacity-60" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {Array.from({ length: 6 }).map((_, r) =>
            Array.from({ length: 9 }).map((__, c) => {
              const taken = (r * 7 + c * 3) % 5 < 2;
              return (
                <g key={`${r}-${c}`} transform={`translate(${40 + c * 60} ${60 + r * 130})`}>
                  <path d="M0 80 V0 H52 V80" fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={2} />
                  <rect x={6} y={6} width={40} height={68} rx={4} fill={taken ? "#DC2626" : "#16A34A"} fillOpacity={taken ? 0.18 : 0.22} />
                  {taken && <rect x={12} y={14} width={28} height={52} rx={7} fill="#94A3B8" fillOpacity={0.55} />}
                </g>
              );
            }),
          )}
        </svg>
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-400">Smart Park · Novi Pazar</p>
          <p className="mt-3 max-w-md text-2xl font-semibold leading-snug">Rezervišite mesto pre polaska. Vozite direktno do njega.</p>
        </div>
      </div>
    </div>
  );
}
