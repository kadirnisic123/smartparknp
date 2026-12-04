// Formatting helpers: Serbian Latin, RSD, DD.MM.YYYY, 24h, Europe/Belgrade.

export const TIME_ZONE = "Europe/Belgrade";

const numberFmt = new Intl.NumberFormat("sr-Latn-RS", { maximumFractionDigits: 0 });

export function formatRSD(amount: number): string {
  return `${numberFmt.format(Math.round(amount))} RSD`;
}

function parts(date: Date) {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { d: get("day"), m: get("month"), y: get("year"), h: get("hour"), min: get("minute") };
}

/** DD.MM.YYYY */
export function formatDate(date: Date): string {
  const { d, m, y } = parts(date);
  return `${d}.${m}.${y}`;
}

/** HH:MM (24h) */
export function formatTime(date: Date): string {
  const { h, min } = parts(date);
  return `${h}:${min}`;
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

/** Minutes since midnight in Belgrade for the given instant. */
export function belgradeMinutes(date: Date): number {
  const { h, min } = parts(date);
  return Number(h) * 60 + Number(min);
}

/** "30 min", "1 h", "1 h 30 min" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toLocaleString("sr-Latn-RS", { maximumFractionDigits: 1 })} km`;
}

/** Serbian plural for "mesto": 1 mesto, 2 mesta, 5 mesta */
export function mestaLabel(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "mesto";
  return "mesta";
}
