"use client";

import { ArrowRight, Clock, Navigation, X } from "lucide-react";
import { AvailabilityBar, DemoBadge } from "@/components/parking/availability-bar";
import type { LocationSummary } from "@/components/parking/location-summary";
import { formatDistance, formatRSD } from "@/lib/format";
import { isOpenAt } from "@/lib/hours";
import { hoursLabel, PARKING_TYPE_LABEL } from "@/lib/labels";
import { useNow } from "@/lib/use-now";

export function LocationDetail({
  location: l,
  distance,
  onClose,
}: {
  location: LocationSummary;
  distance: number;
  onClose: () => void;
}) {
  const now = useNow();
  const a = l.availability;
  const open = now ? isOpenAt(l.openingHours, now) : null;

  return (
    <div className="sp-in flex max-h-full flex-col overflow-hidden" role="dialog" aria-label={`Detalji: ${l.name}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-semibold text-ink">{l.name}</h2>
            {l.isDemo && <DemoBadge />}
          </div>
          <p className="mt-0.5 text-[13px] text-muted">{l.address}</p>
        </div>
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm -mr-2 -mt-1 px-2" aria-label="Zatvori detalje">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-y-auto px-5 py-4">
        <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-md border border-line bg-line text-center">
          {[
            { k: "Ukupno", v: a.total, c: "text-ink" },
            { k: "Slobodno", v: a.available, c: "text-ok" },
            { k: "Zauzeto", v: a.occupied, c: "text-danger" },
            { k: "Rezerv.", v: a.reserved, c: "text-amber-600" },
          ].map((s) => (
            <div key={s.k} className="bg-surface px-1 py-2.5">
              <dd className={`font-mono text-lg font-semibold ${s.c}`}>{s.v}</dd>
              <dt className="text-[11px] text-muted">{s.k}</dt>
            </div>
          ))}
        </dl>
        <AvailabilityBar a={a} className="mt-3" />

        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Cena</dt>
            <dd><span className="font-mono font-semibold">{formatRSD(l.pricePerHour)}</span> / sat</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Tip</dt>
            <dd>{PARKING_TYPE_LABEL[l.type]}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Radno vreme</dt>
            <dd className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted" />
              {hoursLabel(l.openingHours)}
              {open !== null && (
                <span className={`text-xs font-medium ${open ? "text-ok" : "text-danger"}`}>
                  {open ? "Otvoreno" : "Zatvoreno"}
                </span>
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Udaljenost</dt>
            <dd className="font-mono">{formatDistance(distance)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Operater</dt>
            <dd className="text-right">{l.operatorName}</dd>
          </div>
        </dl>

        <p className="mt-5 text-sm leading-relaxed text-slate-600">{l.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {l.features.map((f) => (
            <li key={f} className="rounded-sm border border-line bg-canvas px-2 py-0.5 text-xs text-slate-600">{f}</li>
          ))}
        </ul>
        {l.isDemo && (
          <p className="mt-5 rounded-md bg-canvas px-3 py-2 text-xs text-muted">
            Demonstraciona lokacija. Položaj na mapi je približan i ne predstavlja stvaran parking objekat.
          </p>
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-line px-5 py-4">
        {/* Plain anchor: a full page load is more reliable than a client-side
            transition when the map overlay and the URL sync are in play (mobile). */}
        <a href={`/parking/${encodeURIComponent(l.slug)}`} className="btn btn-primary">
          Izaberi mesto <ArrowRight className="h-4 w-4" />
        </a>
        <a
          className="btn btn-outline"
          href={`https://www.openstreetmap.org/directions?to=${l.latitude}%2C${l.longitude}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Navigacija do lokacije (OpenStreetMap)"
        >
          <Navigation className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
