"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Clock, Mail, MapPin, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/", label: "Početna" },
  { href: "/#kako-funkcionise", label: "Kako funkcioniše" },
  { href: "/parking", label: "Parking lokacije" },
];

export function SiteHeader({ variant = "default" }: { variant?: "default" | "app" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href);

  return (
    <>
    {variant === "default" && (
      <div className="hidden bg-line text-[12px] text-ink md:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6">
          <p className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-brand" /> Novi Pazar, Srbija</span>
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-brand" /> Radnim danima 08–20 h</span>
          </p>
          <a href="mailto:podrska@smartpark.rs" className="flex items-center gap-1.5 hover:text-brand">
            <Mail className="h-3.5 w-3.5 text-brand" /> podrska@smartpark.rs
          </a>
        </div>
      </div>
    )}
    <header className="sticky top-0 z-[1100] border-b border-line bg-surface shadow-[0_1px_0_rgb(0_0_0/0.02)]">
      <div
        className={cn(
          "mx-auto flex h-16 items-center justify-between gap-6 px-4 sm:px-6",
          variant === "app" ? "max-w-none" : "max-w-7xl",
        )}
      >
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Glavna navigacija" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={cn(
                      "relative px-3 py-2 font-[family-name:var(--font-heading)] text-[13px] font-semibold uppercase tracking-wide transition-colors after:absolute after:inset-x-3 after:-bottom-[19px] after:h-[3px] after:bg-accent after:transition-opacity",
                      isActive(n.href)
                        ? "text-brand after:opacity-100"
                        : "text-ink after:opacity-0 hover:text-brand hover:after:opacity-100",
                    )}
                    aria-current={isActive(n.href) ? "page" : undefined}
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/prijava" className="btn btn-ghost btn-sm">
            Prijava
          </Link>
          <Link href="/registracija" className="btn btn-primary btn-sm">
            Registracija
          </Link>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm -mr-2 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Zatvori meni" : "Otvori meni"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobilna navigacija" className="border-t border-line bg-surface md:hidden">
          <ul className="space-y-1 px-4 py-3">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block rounded-md px-3 py-2.5 font-[family-name:var(--font-heading)] text-sm font-semibold uppercase tracking-wide hover:bg-canvas">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-2 gap-2 border-t border-line px-4 py-3">
            <Link href="/prijava" className="btn btn-outline">
              Prijava
            </Link>
            <Link href="/registracija" className="btn btn-primary">
              Registracija
            </Link>
          </div>
        </nav>
      )}
    </header>
    </>
  );
}
