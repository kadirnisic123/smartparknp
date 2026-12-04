import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CarFront,
  ChevronRight,
  Building2,
  LogIn,
  MapPin,
  MousePointerClick,
  Search,
  UserPlus,
} from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { HomeMap } from "@/components/home/home-map";
import { AvailabilityBar, AvailabilityBadge, DemoBadge } from "@/components/parking/availability-bar";
import { availabilityOf, getLocations, getPlatformStats } from "@/lib/data";
import { toMapLocation } from "@/lib/map-data";
import { formatRSD } from "@/lib/format";
import { hoursLabel, PARKING_TYPE_LABEL } from "@/lib/labels";

const STEPS = [
  {
    icon: Search,
    title: "Pronađite parking",
    text: "Na mapi Novog Pazara vidite sve lokacije, cene i broj slobodnih mesta u ovom trenutku.",
  },
  {
    icon: MousePointerClick,
    title: "Izaberite slobodno mesto",
    text: "Otvorite raspored parkinga i izaberite tačno mesto — zeleno je slobodno, crveno zauzeto.",
  },
  {
    icon: CalendarClock,
    title: "Rezervišite",
    text: "Odaberite trajanje i tablice vozila. Cenu vidite pre potvrde, plaćate na lokaciji.",
  },
  {
    icon: CarFront,
    title: "Stignite i parkirajte",
    text: "Vozite direktno do svog mesta. Trajanje parkiranja pratite uživo u nalogu.",
  },
];

const QUICK_LINKS = [
  { icon: Search, label: "Pronađi parking", href: "/parking" },
  { icon: MapPin, label: "Slobodna parking mesta", href: "/parking" },
  { icon: CalendarClock, label: "Kako funkcioniše", href: "#kako-funkcionise" },
  { icon: UserPlus, label: "Napravite nalog", href: "/registracija" },
  { icon: LogIn, label: "Prijava", href: "/prijava" },
  { icon: Building2, label: "Za vlasnike parkinga", href: "#za-operatere" },
];

export default async function HomePage() {
  const [locations, stats] = await Promise.all([getLocations(), getPlatformStats()]);
  const mapLocations = locations.map(toMapLocation);

  const statItems = [
    { label: "Ukupno parking mesta", value: stats.totalSpaces },
    { label: "Trenutno slobodna mesta", value: stats.availableSpaces, tone: "text-ok" },
    { label: "Aktivne rezervacije", value: stats.activeReservations, tone: "text-amber-600" },
    { label: "Parking lokacija", value: stats.locationCount },
  ];

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-navy">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: "url(/hero-lot.svg)" }}
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-navy-900/55" />
          <div className="mx-auto max-w-7xl px-4 pb-28 pt-16 text-center text-white sm:px-6 lg:pb-32 lg:pt-24">
            <p className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-white/80 font-[family-name:var(--font-heading)]">
              <span className="relative flex h-2 w-2">
                <span className="sp-pulse absolute inset-0 rounded-full bg-accent" />
                <span className="relative h-2 w-2 rounded-full bg-accent" />
              </span>
              Novi Pazar · Pametna mobilnost
            </p>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Parking na dohvat ruke
            </h1>
            <p className="mx-auto mt-4 max-w-2xl font-[family-name:var(--font-heading)] text-lg font-bold text-white sm:text-xl">
              Pronađite, izaberite i rezervišite parking mesto za nekoliko klikova
            </p>
            <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-white/80">
              Pogledajte slobodna mesta u Novom Pazaru, rezervišite ih unapred i stignite bez nepotrebnog traženja
              parkinga.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/parking" className="btn btn-accent h-11 px-6">
                Pronađi parking <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#kako-funkcionise"
                className="btn h-11 border border-white/60 px-6 text-white hover:bg-white hover:text-navy"
              >
                Kako funkcioniše
              </Link>
            </div>
          </div>
        </section>

        {/* Action boxes overlapping the hero */}
        <section className="relative z-10 -mt-14 px-4 sm:px-6">
          <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
            {[
              { title: "Gde ima slobodnog mesta?", href: "/parking", cta: "Traži", icon: Search },
              { title: "Imate nalog? Pogledajte rezervacije", href: "/prijava", cta: "Prijava", icon: CalendarClock },
            ].map((b) => (
              <div key={b.title} className="white-box flex items-center justify-between gap-4 border-t-4 border-accent px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand-50 text-brand">
                    <b.icon className="h-5 w-5" />
                  </span>
                  <h2 className="text-[15px] font-bold leading-snug">{b.title}</h2>
                </div>
                <Link href={b.href} className="btn btn-primary btn-sm shrink-0 px-5 uppercase tracking-wide">
                  {b.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Quick links */}
        <section aria-label="Brze veze" className="mt-12 bg-brand">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {QUICK_LINKS.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="group white-box flex flex-col items-center gap-3 px-4 py-6 text-center transition-colors hover:bg-accent"
                >
                  <q.icon className="h-8 w-8 text-brand transition-colors group-hover:text-white" strokeWidth={1.6} />
                  <span className="font-[family-name:var(--font-heading)] text-[13px] font-bold leading-snug text-navy transition-colors group-hover:text-white">
                    {q.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Live map */}
        <section aria-labelledby="map-heading" className="border-b border-line bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="map-heading" className="section-title">Parking mapa</h2>
              <div className="flex items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ok" />Slobodno</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-600" />Skoro puno</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-danger" />Puno</span>
              </div>
            </div>
            <div className="panel mt-6 overflow-hidden shadow-[var(--shadow-panel)]">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm font-semibold">
                <MapPin className="h-4 w-4 text-brand" /> Novi Pazar
              </div>
              <div className="relative h-[340px] sm:h-[460px]">
                <HomeMap locations={mapLocations} />
              </div>
            </div>
          </div>
        </section>

        {/* Live stats */}
        <section aria-labelledby="stats-heading" className="border-b border-line bg-canvas">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="stats-heading" className="section-title">Stanje u ovom trenutku</h2>
              <p className="text-xs text-muted">Izračunato iz stanja svih parking mesta na platformi · demonstracioni podaci</p>
            </div>
            <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-line gap-px lg:grid-cols-4">
              {statItems.map((s) => (
                <div key={s.label} className="bg-surface px-5 py-5">
                  <dt className="text-[13px] text-muted">{s.label}</dt>
                  <dd className={`mt-1.5 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight ${s.tone ?? "text-navy"}`}>
                    {s.value.toLocaleString("sr-Latn-RS")}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* How it works */}
        <section id="kako-funkcionise" className="scroll-mt-20 bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="section-title">Kako funkcioniše</h2>
              <p className="mt-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-navy">Od mape do parking mesta u četiri koraka</p>
              <p className="mt-3 text-slate-600">
                Bez instaliranja aplikacije. Otvorite Smart Park u pretraživaču telefona ili računara.
              </p>
            </div>
            <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <s.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-xs text-muted">0{i + 1}</span>
                    {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-line md:block" />}
                  </div>
                  <h3 className="mt-5 font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Locations preview */}
        <section className="border-t border-line bg-canvas">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="section-title">Parking lokacije</h2>
              </div>
              <Link href="/parking" className="btn btn-outline btn-sm">
                Sve lokacije na mapi <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="panel mt-8 divide-y divide-line overflow-hidden">
              {locations.map((l) => {
                const a = availabilityOf(l);
                return (
                  <Link
                    key={l.id}
                    href={`/parking/${l.slug}`}
                    className="group grid items-center gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-canvas sm:grid-cols-[1.6fr_1fr_1fr_auto]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium text-ink">{l.name}</span>
                        <DemoBadge />
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted">
                        {PARKING_TYPE_LABEL[l.type]} · {l.district} · {hoursLabel(l.openingHours)}
                      </p>
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <AvailabilityBadge available={a.available} total={a.total} />
                        <span className="font-mono text-muted">{a.available}/{a.total}</span>
                      </div>
                      <AvailabilityBar a={a} />
                    </div>
                    <div className="text-sm">
                      <span className="font-mono font-semibold text-ink">{formatRSD(l.pricePerHour)}</span>
                      <span className="text-muted"> / sat</span>
                    </div>
                    <span className="hidden items-center gap-1 text-sm font-medium text-brand sm:flex">
                      Raspored <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Operators */}
        <section id="za-operatere" className="scroll-mt-20 bg-surface">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
            <div>
              <h2 className="section-title">Za vlasnike parkinga</h2>
              <p className="mt-5 font-[family-name:var(--font-heading)] text-lg font-semibold text-navy">Popunite mesta pre nego što vozač stigne</p>
              <p className="mt-4 max-w-lg text-slate-600">
                Operateri dobijaju kontrolnu tablu sa rasporedom parkinga uživo, dolascima i odlascima vozila i
                pregledom prihoda. Sistem je pripremljen za rampe, kamere za prepoznavanje tablica i senzore zauzetosti.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                {[
                  "Bez troškova pristupa — provizija samo na ostvarene rezervacije",
                  "Upravljanje cenama, radnim vremenom i rasporedom mesta",
                  "Evidencija ulaza i izlaza i dnevnik aktivnosti",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span className="mt-2 h-1 w-3 shrink-0 bg-accent" /> {t}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:operateri@smartpark.rs?subject=Partnerstvo%20Smart%20Park"
                className="btn btn-primary mt-8"
              >
                Postanite partner <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <div className="white-box border-t-4 border-accent p-6">
              <p className="eyebrow">Primer obračuna rezervacije</p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-slate-600">Cena parkinga (1 h)</dt><dd className="font-mono font-semibold">{formatRSD(100)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-600">Operater parkinga dobija</dt><dd className="font-mono font-semibold text-ok">{formatRSD(90)}</dd></div>
                <div className="flex justify-between border-t border-line pt-3"><dt className="text-slate-600">Provizija Smart Park (10%)</dt><dd className="font-mono font-semibold">{formatRSD(10)}</dd></div>
              </dl>
              <div className="mt-6 flex h-2 overflow-hidden rounded-full">
                <span className="w-[90%] bg-ok" />
                <span className="w-[10%] bg-navy" />
              </div>
              <p className="mt-4 text-xs text-muted">Plaćanje se u prvoj verziji vrši na lokaciji (gotovina ili kartica na naplatnom mestu).</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
