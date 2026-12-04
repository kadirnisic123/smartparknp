// Reservation draft logic. In milestone 2 the server recomputes and validates
// all of this (price, hours, overlap) inside a database transaction; the
// client version only drives the UI preview.
import { belgradeMinutes } from "./format";
import { isOpenAt } from "./hours";
import { reservationPrice } from "./pricing";
import type { OpeningHours, ReservationStatus } from "./types";

export const DURATION_PRESETS = [30, 60, 120, 180] as const;
export const MIN_CUSTOM_MINUTES = 15;
export const MAX_CUSTOM_MINUTES = 12 * 60;
export const ARRIVAL_OFFSETS = [
  { minutes: 0, label: "Odmah" },
  { minutes: 15, label: "Za 15 min" },
  { minutes: 30, label: "Za 30 min" },
  { minutes: 60, label: "Za 1 h" },
] as const;

/** Minutes after start in which the vehicle must arrive before the reservation expires. */
export const ARRIVAL_GRACE_MINUTES = 15;

export interface DraftWindow {
  start: Date;
  end: Date;
  price: number;
  /** null when valid, else a user-facing reason */
  problem: string | null;
}

export function draftWindow(now: Date, offsetMinutes: number, durationMinutes: number, pricePerHour: number, hours: OpeningHours): DraftWindow {
  const start = new Date(Math.ceil((now.getTime() + offsetMinutes * 60_000) / 60_000) * 60_000);
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  let problem: string | null = null;
  if (durationMinutes < MIN_CUSTOM_MINUTES || durationMinutes > MAX_CUSTOM_MINUTES) {
    problem = `Trajanje mora biti između ${MIN_CUSTOM_MINUTES} min i ${MAX_CUSTOM_MINUTES / 60} h.`;
  } else if (!hours.allDay) {
    const [ch, cm] = hours.close.split(":").map(Number);
    const close = ch * 60 + cm;
    const startMin = belgradeMinutes(start);
    if (!isOpenAt(hours, start)) problem = `Parking je zatvoren u izabrano vreme (radno vreme ${hours.open}–${hours.close}).`;
    else if (startMin + durationMinutes > close) problem = `Rezervacija prelazi kraj radnog vremena (${hours.close}).`;
  }
  return { start, end, price: reservationPrice(pricePerHour, durationMinutes), problem };
}

export const RESERVATION_STATUS_LABEL: Record<ReservationStatus, string> = {
  pending: "Na čekanju",
  confirmed: "Potvrđena",
  active: "Aktivna",
  completed: "Završena",
  cancelled: "Otkazana",
  expired: "Istekla",
};
