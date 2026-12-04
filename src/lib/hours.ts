import { belgradeMinutes } from "./format";
import type { OpeningHours } from "./types";

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function isOpenAt(h: OpeningHours, at: Date): boolean {
  if (h.allDay) return true;
  const now = belgradeMinutes(at);
  const open = toMin(h.open);
  const close = toMin(h.close);
  return close > open ? now >= open && now < close : now >= open || now < close;
}
