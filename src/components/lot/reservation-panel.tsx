"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BatteryCharging, Car, Check, CircleCheck, Clock, Info, MousePointerClick, Plus, Ticket } from "lucide-react";
import type { OpeningHours, ParkingSpace, Vehicle } from "@/lib/types";
import { formatDate, formatDuration, formatRSD, formatTime } from "@/lib/format";
import { ARRIVAL_GRACE_MINUTES, ARRIVAL_OFFSETS, DURATION_PRESETS, draftWindow, MAX_CUSTOM_MINUTES, MIN_CUSTOM_MINUTES, RESERVATION_STATUS_LABEL } from "@/lib/reservation";
import { normalizePlate } from "@/lib/validation";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import type { LocalReservation } from "./types";

const STEPS = ["Mesto", "Trajanje", "Vozilo", "Potvrda"];

interface PanelLocation {
  name: string;
  pricePerHour: number;
  openingHours: OpeningHours;
}

function StepBar({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-1.5 px-5 pt-4" aria-label="Koraci rezervacije">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col gap-1.5" aria-current={i === step ? "step" : undefined}>
          <span className={cn("h-1 rounded-full", i <= step ? "bg-brand" : "bg-line")} />
          <span className={cn("text-[11px]", i === step ? "font-medium text-ink" : "text-muted")}>
            {i + 1}. {s}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Row({ k, v, mono }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <dt className="text-muted">{k}</dt>
      <dd className={cn("text-right", mono && "font-mono")}>{v}</dd>
    </div>
  );
}

export function SpaceTags({ space }: { space: ParkingSpace }) {
  if (!space.tags?.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {space.tags.includes("accessible") && (
        <span className="rounded-sm bg-brand-50 px-1.5 py-0.5 text-xs text-brand-600">Mesto za osobe sa invaliditetom</span>
      )}
      {space.tags.includes("ev") && (
        <span className="flex items-center gap-1 rounded-sm bg-ok-50 px-1.5 py-0.5 text-xs text-ok">
          <BatteryCharging className="h-3 w-3" /> Punjač za EV
        </span>
      )}
    </div>
  );
}

export function EmptyPanel({ onPickFirst, availableCount }: { onPickFirst: () => void; availableCount: number }) {
  return (
    <div className="px-5 py-8 text-center">
      <span className="mx-auto grid h-10 w-10 place-items-center rounded-md border border-line bg-canvas">
        <MousePointerClick className="h-5 w-5 text-navy" />
      </span>
      <h2 className="mt-4 font-semibold">Izaberite parking mesto</h2>
      <p className="mx-auto mt-1.5 max-w-[260px] text-sm text-slate-600">
        Kliknite na zeleno mesto na rasporedu. Zauzeta i rezervisana mesta nije moguće izabrati.
      </p>
      <button type="button" className="btn btn-outline btn-sm mt-5" onClick={onPickFirst} disabled={availableCount === 0}>
        {availableCount === 0 ? "Nema slobodnih mesta" : "Predloži mesto najbliže ulazu"}
      </button>
    </div>
  );
}

export function ReservationWizard({
  location,
  space,
  vehicles,
  onConfirm,
  onClear,
}: {
  location: PanelLocation;
  space: ParkingSpace;
  vehicles: Vehicle[];
  onConfirm: (r: Omit<LocalReservation, "code" | "createdAt" | "status" | "locationName">) => void;
  onClear: () => void;
}) {
  const now = useNow(15_000);
  const [step, setStep] = useState(0);
  const [duration, setDuration] = useState<number>(60);
  const [custom, setCustom] = useState(false);
  const [offset, setOffset] = useState(0);
  const [vehicleId, setVehicleId] = useState<string>(vehicles[0]?.id ?? "new");
  const [plateInput, setPlateInput] = useState("");
  const [plateTouched, setPlateTouched] = useState(false);

  const draft = useMemo(
    () => (now ? draftWindow(now, offset, duration, location.pricePerHour, location.openingHours) : null),
    [now, offset, duration, location.pricePerHour, location.openingHours],
  );

  const plate = vehicleId === "new" ? normalizePlate(plateInput) : vehicles.find((v) => v.id === vehicleId)?.registrationNumber ?? null;
  const vehicleName = vehicles.find((v) => v.id === vehicleId)?.vehicleName;

  const canNext =
    step === 0 || (step === 1 && !!draft && !draft.problem) || step === 2 || (step === 3 && !!draft && !draft.problem && !!plate);

  function next() {
    if (step === 2 && !plate) {
      setPlateTouched(true);
      return;
    }
    if (step < 3) return setStep(step + 1);
    if (draft && plate && !draft.problem) {
      onConfirm({
        spaceId: space.id,
        spaceNumber: space.number,
        registrationNumber: plate,
        vehicleName: vehicleId === "new" ? undefined : vehicleName,
        start: draft.start,
        end: draft.end,
        durationMinutes: duration,
        price: draft.price,
      });
    }
  }

  return (
    <div className="flex h-full flex-col">
      <StepBar step={step} />
      <div className="flex-1 overflow-y-auto px-5 py-5">
        {step === 0 && (
          <div className="sp-in">
            <p className="eyebrow">Parking mesto</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="grid h-12 min-w-14 place-items-center rounded-md bg-brand px-2 font-mono text-lg font-semibold text-white">
                {space.number}
              </span>
              <div>
                <p className="font-medium">{location.name}</p>
                <p className="flex items-center gap-1.5 text-sm text-ok">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Slobodno
                </p>
              </div>
            </div>
            <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
              <Row k="Cena" v={`${formatRSD(location.pricePerHour)} / sat`} mono />
              <Row k="Red" v={space.row} />
              <Row k="Plaćanje" v="Na lokaciji" />
            </dl>
            <div className="mt-4"><SpaceTags space={space} /></div>
          </div>
        )}

        {step === 1 && (
          <div className="sp-in space-y-5">
            <fieldset>
              <legend className="label">Trajanje</legend>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {DURATION_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={!custom && duration === m}
                    onClick={() => {
                      setCustom(false);
                      setDuration(m);
                    }}
                    className={cn(
                      "rounded-md border px-2 py-2.5 text-sm",
                      !custom && duration === m ? "border-brand bg-brand-50 font-medium text-brand-600" : "border-line hover:border-line-strong",
                    )}
                  >
                    {formatDuration(m)}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={custom}
                  onClick={() => setCustom(true)}
                  className={cn(
                    "col-span-2 rounded-md border px-2 py-2.5 text-sm",
                    custom ? "border-brand bg-brand-50 font-medium text-brand-600" : "border-line hover:border-line-strong",
                  )}
                >
                  Prilagođeno
                </button>
              </div>
              {custom && (
                <div className="mt-3 flex items-center gap-2">
                  <button type="button" className="btn btn-outline btn-sm w-9 px-0" aria-label="Smanji 15 minuta" onClick={() => setDuration((d) => Math.max(MIN_CUSTOM_MINUTES, d - 15))}>−</button>
                  <div className="flex-1 rounded-md border border-line py-1.5 text-center font-mono text-sm" aria-live="polite">{formatDuration(duration)}</div>
                  <button type="button" className="btn btn-outline btn-sm w-9 px-0" aria-label="Povećaj 15 minuta" onClick={() => setDuration((d) => Math.min(MAX_CUSTOM_MINUTES, d + 15))}>+</button>
                </div>
              )}
            </fieldset>
            <fieldset>
              <legend className="label">Vreme dolaska</legend>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {ARRIVAL_OFFSETS.map((o) => (
                  <button
                    key={o.minutes}
                    type="button"
                    aria-pressed={offset === o.minutes}
                    onClick={() => setOffset(o.minutes)}
                    className={cn(
                      "rounded-md border px-1 py-2 text-[13px]",
                      offset === o.minutes ? "border-brand bg-brand-50 font-medium text-brand-600" : "border-line hover:border-line-strong",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </fieldset>
            {draft && (
              <div className="rounded-md border border-line bg-canvas p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600"><Clock className="h-3.5 w-3.5" /> {formatTime(draft.start)} – {formatTime(draft.end)}</span>
                  <span className="font-mono font-semibold">{formatRSD(draft.price)}</span>
                </div>
                {draft.problem && <p className="mt-2 text-[13px] text-danger" role="alert">{draft.problem}</p>}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="sp-in">
            <fieldset>
              <legend className="label">Vozilo</legend>
              <div className="mt-2 space-y-1.5">
                {vehicles.map((v) => (
                  <label
                    key={v.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5",
                      vehicleId === v.id ? "border-brand bg-brand-50/50" : "border-line hover:border-line-strong",
                    )}
                  >
                    <input type="radio" name="vehicle" value={v.id} checked={vehicleId === v.id} onChange={() => setVehicleId(v.id)} className="accent-[#2563EB]" />
                    <span className="plate"><span className="bg-[#1E40AF] px-1 py-0.5 text-[9px] text-white">SRB</span><span className="px-1.5 py-0.5">{v.registrationNumber}</span></span>
                    <span className="truncate text-sm text-slate-600">{v.vehicleName}</span>
                  </label>
                ))}
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5",
                    vehicleId === "new" ? "border-brand bg-brand-50/50" : "border-line hover:border-line-strong",
                  )}
                >
                  <input type="radio" name="vehicle" value="new" checked={vehicleId === "new"} onChange={() => setVehicleId("new")} className="accent-[#2563EB]" />
                  <Plus className="h-4 w-4 text-muted" />
                  <span className="text-sm">Drugo vozilo</span>
                </label>
              </div>
            </fieldset>
            {vehicleId === "new" && (
              <div className="mt-4">
                <label htmlFor="plate" className="label">Registarska oznaka</label>
                <input
                  id="plate"
                  className={cn("input mt-1.5 font-mono uppercase", plateTouched && !plate && "border-danger")}
                  placeholder="NP-123-AB"
                  value={plateInput}
                  maxLength={12}
                  autoComplete="off"
                  onChange={(e) => setPlateInput(e.target.value)}
                  onBlur={() => setPlateTouched(true)}
                  aria-invalid={plateTouched && !plate}
                  aria-describedby="plate-hint"
                />
                <p id="plate-hint" className={cn("mt-1.5 text-xs", plateTouched && !plate ? "text-danger" : "text-muted")}>
                  {plateTouched && !plate ? "Unesite ispravnu oznaku, npr. NP-123-AB." : "Format: dve slova, 3–5 cifara, 1–2 slova."}
                </p>
              </div>
            )}
          </div>
        )}

        {step === 3 && draft && (
          <div className="sp-in">
            <p className="eyebrow">Pregled rezervacije</p>
            <dl className="mt-3 divide-y divide-line border-y border-line text-sm">
              <Row k="Parking" v={location.name} />
              <Row k="Mesto" v={space.number} mono />
              <Row k="Vozilo" v={plate} mono />
              <Row k="Datum" v={formatDate(draft.start)} mono />
              <Row k="Vreme" v={`${formatTime(draft.start)} – ${formatTime(draft.end)}`} mono />
              <Row k="Trajanje" v={formatDuration(duration)} />
              <Row k="Plaćanje" v="Na lokaciji" />
            </dl>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-sm text-muted">Ukupno</span>
              <span className="font-mono text-2xl font-semibold text-navy">{formatRSD(draft.price)}</span>
            </div>
            {draft.problem && <p className="mt-3 text-[13px] text-danger" role="alert">{draft.problem}</p>}
            <p className="mt-4 flex gap-2 rounded-md bg-canvas p-3 text-xs leading-relaxed text-slate-600">
              <Info className="mt-px h-3.5 w-3.5 shrink-0" />
              Otkazivanje je besplatno do ulaska vozila. Ako vozilo ne stigne u roku od {ARRIVAL_GRACE_MINUTES} min od početka, rezervacija ističe i mesto se oslobađa.
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-t border-line px-5 py-4">
        <button type="button" className="btn btn-outline" onClick={() => (step === 0 ? onClear() : setStep(step - 1))}>
          {step === 0 ? "Poništi izbor" : <><ArrowLeft className="h-4 w-4" /> Nazad</>}
        </button>
        <button type="button" className="btn btn-primary flex-1" onClick={next} disabled={!canNext}>
          {step === 0 && <>Rezerviši mesto <ArrowRight className="h-4 w-4" /></>}
          {(step === 1 || step === 2) && <>Nastavi <ArrowRight className="h-4 w-4" /></>}
          {step === 3 && <><Check className="h-4 w-4" /> Potvrdi rezervaciju</>}
        </button>
      </div>
    </div>
  );
}

export function ReservationCard({
  r,
  onCancel,
  onFocusSpace,
  onExpire,
  onDismiss,
}: {
  r: LocalReservation;
  onCancel: () => void;
  onFocusSpace: () => void;
  onExpire: () => void;
  onDismiss: () => void;
}) {
  const now = useNow(1000);
  const started = now ? now >= r.start : false;
  const expiresAt = new Date(r.start.getTime() + ARRIVAL_GRACE_MINUTES * 60_000);

  // Unconfirmed arrivals expire automatically after the grace period.
  useEffect(() => {
    if (now && r.status === "confirmed" && now.getTime() >= expiresAt.getTime()) onExpire();
  }, [now, r.status, expiresAt.getTime(), onExpire]); // eslint-disable-line react-hooks/exhaustive-deps

  if (r.status === "expired") {
    return (
      <div className="sp-in px-5 py-8 text-center">
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-md border border-line bg-canvas">
          <Clock className="h-5 w-5 text-amber-600" />
        </span>
        <h2 className="mt-4 font-semibold">Rezervacija {r.code} je istekla</h2>
        <p className="mx-auto mt-1.5 max-w-[280px] text-sm text-slate-600">
          Vozilo {r.registrationNumber} nije stiglo u roku od {ARRIVAL_GRACE_MINUTES} min, pa je mesto {r.spaceNumber} oslobođeno. Ništa nije naplaćeno.
        </p>
        <button type="button" className="btn btn-primary btn-sm mt-5" onClick={onDismiss}>Nova rezervacija</button>
      </div>
    );
  }
  const mmss = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="sp-in flex h-full flex-col">
      <div className="border-b border-line bg-ok-50 px-5 py-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ok">
          <CircleCheck className="h-4 w-4" /> Rezervacija {RESERVATION_STATUS_LABEL[r.status].toLowerCase()}
        </p>
        <p className="mt-1 text-xs text-slate-600">Mesto je zadržano za vaše vozilo.</p>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">Broj rezervacije</p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold"><Ticket className="h-4 w-4 text-muted" />{r.code}</p>
          </div>
          <button type="button" onClick={onFocusSpace} className="grid h-12 min-w-14 place-items-center rounded-md bg-brand px-2 font-mono text-lg font-semibold text-white" title="Prikaži na rasporedu">
            {r.spaceNumber}
          </button>
        </div>

        <div className="mt-5 rounded-md border border-line p-4 text-center">
          {now && (
            <>
              <p className="text-xs text-muted">{started ? "Vozilo treba da stigne za" : "Rezervacija počinje za"}</p>
              <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-navy">
                {mmss((started ? expiresAt : r.start).getTime() - now.getTime())}
              </p>
            </>
          )}
          {!now && <p className="text-sm text-muted">…</p>}
        </div>

        <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
          <Row k="Parking" v={r.locationName} />
          <Row k="Vozilo" v={<span className="flex items-center justify-end gap-1.5"><Car className="h-3.5 w-3.5 text-muted" />{r.registrationNumber}</span>} mono />
          <Row k="Datum" v={formatDate(r.start)} mono />
          <Row k="Vreme" v={`${formatTime(r.start)} – ${formatTime(r.end)}`} mono />
          <Row k="Trajanje" v={formatDuration(r.durationMinutes)} />
          <Row k="Cena" v={formatRSD(r.price)} mono />
          <Row k="Plaćanje" v="Na lokaciji · nije plaćeno" />
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Ulazak vozila potvrđuje operater ili sistem na rampi. Tek tada počinje merenje stvarnog vremena parkiranja.
        </p>
      </div>
      <div className="border-t border-line px-5 py-4">
        <button type="button" onClick={onCancel} className="btn btn-outline w-full text-danger hover:bg-danger-50">
          Otkaži rezervaciju
        </button>
      </div>
    </div>
  );
}
