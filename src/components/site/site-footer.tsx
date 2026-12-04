import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy text-slate-300 border-t-4 border-accent">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Logo inverted />
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Platforma za pronalaženje i rezervaciju parking mesta u Novom Pazaru. Parking na dohvat ruke.
          </p>
        </div>
        <div>
          <h3 className="eyebrow text-slate-500!">Vozači</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/parking">Parking lokacije</Link></li>
            <li><Link className="hover:text-white" href="/#kako-funkcionise">Kako funkcioniše</Link></li>
            <li><Link className="hover:text-white" href="/registracija">Napravite nalog</Link></li>
            <li><Link className="hover:text-white" href="/prijava">Prijava</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-slate-500!">Operateri</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/#za-operatere">Za vlasnike parkinga</Link></li>
            <li>
              <a className="hover:text-white" href="mailto:operateri@smartpark.rs?subject=Partnerstvo%20Smart%20Park">
                Postanite partner
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-slate-500!">Kontakt</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-500" /> Novi Pazar, Srbija</li>
            <li>
              <a href="mailto:podrska@smartpark.rs" className="flex items-center gap-2 hover:text-white">
                <Mail className="h-4 w-4 text-slate-500" /> podrska@smartpark.rs
              </a>
            </li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-500" /> Radnim danima 08–20 h</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} Smart Park. Sva prava zadržana.</p>
          <p>Parking lokacije prikazane u aplikaciji su demonstracione. Mapa: © OpenStreetMap saradnici.</p>
        </div>
      </div>
    </footer>
  );
}
