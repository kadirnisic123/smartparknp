"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { ArrowLeft, Clock, Eye, MapPin } from "lucide-react";
import type { ParkingLocation, ParkingSpace, Vehicle } from "@/lib/types";
import { availabilityOf } from "@/lib/availability";
import { formatRSD } from "@/lib/format";
import { hoursLabel, PARKING_TYPE_LABEL } from "@/lib/labels";
import { DemoBadge } from "@/components/parking/availability-bar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Toasts, useToasts } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { LotSvg, type ViewStatus } from "./lot-svg";
import { EmptyPanel, ReservationCard, ReservationWizard } from "./reservation-panel";
import type { LocalReservation } from "./types";

const LEGEND = [
  { label: "Slobodno", cls: "bg-ok" },
  { label: "Zauzeto", cls: "bg-danger" },
  { label: "Rezervisano", cls: "bg-warn" },
  { label: "Vaš izbor", cls: "bg-brand" },
];

function reservationCode(d: Date) {
  return `SP-${d.getTime().toString(36).slice(-6).toUpperCase()}`;
}

export function LotViewer({ location, vehicles }: { location: ParkingLocation; vehicles: Vehicle[] }) {
  const [spaces, setSpaces] = useState<ParkingSpace[]>(location.spaces);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reservation, setReservation] = useState<LocalReservation | null>(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { toasts, push, dismiss } = useToasts();
  const panelRef = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => availabilityOf({ spaces }), [spaces]);
  const selected = spaces.find((s) => s.id === selectedId) ?? null;

  const viewStatus = useCallback(
    (s: ParkingSpace): ViewStatus => {
      if (reservation?.status === "confirmed" && reservation.spaceId === s.id) return "mine";
      if (s.id === selectedId) return "selected";
      return s.status;
    },
    [reservation, selectedId],
  );

  const scrollToPanel = () => {
    if (window.matchMedia("(max-width: 1023px)").matches) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const onSelect = useCallback(
    (s: ParkingSpace) => {
      if (reservation?.status === "confirmed") {
        if (s.id === reservation.spaceId) scrollToPanel();
        else push("Već imate aktivnu rezervaciju. Otkažite je da biste izabrali drugo mesto.", "info");
        return;
      }
      // Never allow selecting occupied, reserved or inactive spaces.
      if (s.status !== "available") return;
      if (reservation) setReservation(null); // clear an expired reservation notice
      setSelectedId((cur) => (cur === s.id ? null : s.id));
      scrollToPanel();
    },
    [reservation, push],
  );

  function pickNearestEntrance() {
    const { x, y } = location.layout.entrance;
    const best = spaces
      .filter((s) => s.status === "available")
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
    if (best) {
      setSelectedId(best.id);
      scrollToPanel();
    }
  }

  function confirm(r: Omit<LocalReservation, "code" | "createdAt" | "status" | "locationName">) {
    const target = spaces.find((s) => s.id === r.spaceId);
    if (!target || target.status !== "available") {
      push("Mesto više nije slobodno. Izaberite drugo mesto.", "info");
      setSelectedId(null);
      return;
    }
    const createdAt = new Date();
    setSpaces((prev) => prev.map((s) => (s.id === r.spaceId ? { ...s, status: "reserved" as const } : s)));
    setReservation({ ...r, code: reservationCode(createdAt), createdAt, status: "confirmed", locationName: location.name });
    setSelectedId(null);
    push(`Mesto ${r.spaceNumber} je rezervisano za ${r.registrationNumber}.`);
  }

  const expire = useCallback(() => {
    if (!reservation || reservation.status !== "confirmed") return;
    const spaceId = reservation.spaceId;
    setSpaces((prev) => prev.map((s) => (s.id === spaceId ? { ...s, status: "available" as const } : s)));
    setReservation({ ...reservation, status: "expired" });
    push(`Rezervacija ${reservation.code} je istekla jer vozilo nije stiglo na vreme.`, "info");
  }, [reservation, push]);

  function cancel() {
    if (!reservation || reservation.status !== "confirmed") return;
    setSpaces((prev) => prev.map((s) => (s.id === reservation.spaceId ? { ...s, status: "available" as const } : s)));
    push(`Rezervacija ${reservation.code} je otkazana. Mesto ${reservation.spaceNumber} je ponovo slobodno.`, "info");
    setReservation(null);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:py-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href={`/parking?lokacija=${location.slug}`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Sve lokacije
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-navy">{location.name}</h1>
            {location.isDemo && <DemoBadge />}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-muted" />{location.address}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-muted" />{hoursLabel(location.openingHours)}</span>
            <span>{PARKING_TYPE_LABEL[location.type]}</span>
            <span><span className="font-mono font-semibold text-ink">{formatRSD(location.pricePerHour)}</span> / sat</span>
          </p>
        </div>
        <dl className="grid grid-cols-4 overflow-hidden rounded-md border border-line bg-line gap-px text-center">
          {[
            { k: "Ukupno", v: counts.total, c: "text-ink" },
            { k: "Slobodno", v: counts.available, c: "text-ok" },
            { k: "Zauzeto", v: counts.occupied, c: "text-danger" },
            { k: "Rezerv.", v: counts.reserved, c: "text-amber-600" },
          ].map((s) => (
            <div key={s.k} className="bg-surface px-3 py-2 sm:px-4">
              <dd className={`font-mono text-lg font-semibold tabular-nums ${s.c}`} aria-live="polite">{s.v}</dd>
              <dt className="text-[11px] text-muted">{s.k}</dt>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_380px]">
        {/* Layout */}
        <section className="panel min-w-0 overflow-hidden" aria-labelledby="layout-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 id="layout-heading" className="text-sm font-medium">Raspored mesta · Nivo 0</h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ul className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                {LEGEND.map((l) => (
                  <li key={l.label} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm ${l.cls}`} />{l.label}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                aria-pressed={onlyAvailable}
                className={cn("btn btn-sm", onlyAvailable ? "btn-dark" : "btn-outline")}
              >
                <Eye className="h-3.5 w-3.5" /> Samo slobodna
              </button>
            </div>
          </div>
          <div className="overflow-x-auto bg-[#0B1222]">
            <div className="min-w-[560px] p-2 sm:p-4">
              <LotSvg layout={location.layout} spaces={spaces} viewStatus={viewStatus} onSelect={onSelect} onlyAvailable={onlyAvailable} />
            </div>
          </div>
          <p className="border-t border-line px-4 py-2.5 text-xs text-muted">
            Smer kretanja je označen strelicama. Mesta birate klikom ili tastaturom (Tab, zatim Enter).
          </p>
        </section>

        {/* Side panel */}
        <aside ref={panelRef} className="panel flex min-h-[420px] scroll-mt-20 flex-col overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)]" aria-label="Rezervacija">
          {reservation ? (
            <ReservationCard
              r={reservation}
              onCancel={() => setConfirmCancel(true)}
              onExpire={expire}
              onDismiss={() => setReservation(null)}
              onFocusSpace={() => document.querySelector<SVGGElement>(`[aria-label^="Mesto ${reservation.spaceNumber},"]`)?.focus()}
            />
          ) : selected ? (
            <ReservationWizard
              key={selected.id}
              location={location}
              space={selected}
              vehicles={vehicles}
              onConfirm={confirm}
              onClear={() => setSelectedId(null)}
            />
          ) : (
            <EmptyPanel onPickFirst={pickNearestEntrance} availableCount={counts.available} />
          )}
          {location.isDemo && (
            <p className="border-t border-line bg-canvas px-5 py-2.5 text-[11px] leading-relaxed text-muted">
              Demo režim: rezervacija važi samo u ovom prikazu i ne šalje se operateru. Nalozi i trajno čuvanje rezervacija stižu u sledećoj fazi.
            </p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Otkazati rezervaciju?"
        description={reservation ? <>Mesto <strong className="font-mono">{reservation.spaceNumber}</strong> biće oslobođeno za druge vozače. Otkazivanje je besplatno.</> : null}
        confirmLabel="Otkaži rezervaciju"
        cancelLabel="Zadrži"
        tone="danger"
        onConfirm={cancel}
        onClose={() => setConfirmCancel(false)}
      />
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
