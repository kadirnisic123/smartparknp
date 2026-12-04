// ─────────────────────────────────────────────────────────────────────────────
// DEMONSTRATION DATA — the single source of stub data for milestone 1.
//
// Every location below is a clearly marked demonstration facility. Coordinates
// are approximate points in Novi Pazar chosen for the demo; they do NOT
// represent verified real parking facilities. Space statuses are generated
// deterministically (not randomly) so every visitor sees the same state.
//
// Milestone 2 replaces this module with database queries (see PLAN.md);
// components only talk to `src/lib/data.ts`, never to this file directly.
// ─────────────────────────────────────────────────────────────────────────────
import type { LotLayout, ParkingLocation, ParkingSpace, ParkingType, Vehicle } from "./types";

const SPACE_W = 44;
const SPACE_H = 72;
const LANE = 64;
const SIDE = 64;
const PAD = 20;
const ISLAND = 22;

interface LotConfig {
  rows: string[]; // paired: [top, bottom, top, bottom, ...]
  perRow: number;
  occupiedPct: number;
  reservedPct: number;
}

/** Small deterministic hash → 0..99 */
function bucket(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100;
}

function buildLot(locationId: string, cfg: LotConfig): { layout: LotLayout; spaces: ParkingSpace[] } {
  const blocks = Math.ceil(cfg.rows.length / 2);
  const innerW = cfg.perRow * SPACE_W;
  const width = SIDE + innerW + SIDE;
  const blockH = SPACE_H + LANE + SPACE_H;
  const height = PAD + blocks * blockH + (blocks - 1) * ISLAND + PAD;

  const spaces: ParkingSpace[] = [];
  const lanes: LotLayout["lanes"] = [
    { x: 0, y: 0, w: SIDE, h: height, flow: "down" },
    { x: SIDE + innerW, y: 0, w: SIDE, h: height, flow: "down" },
  ];
  const rowLabels: LotLayout["rowLabels"] = [];

  for (let b = 0; b < blocks; b++) {
    const top = PAD + b * (blockH + ISLAND);
    lanes.push({ x: SIDE, y: top + SPACE_H, w: innerW, h: LANE, flow: "right" });

    [0, 1].forEach((side) => {
      const row = cfg.rows[b * 2 + side];
      if (!row) return;
      const y = side === 0 ? top : top + SPACE_H + LANE;
      rowLabels.push({ label: row, x: SIDE / 2, y: y + SPACE_H / 2 });
      for (let i = 0; i < cfg.perRow; i++) {
        const number = `${row}-${String(i + 1).padStart(2, "0")}`;
        const roll = bucket(`${locationId}:${number}`);
        const status =
          roll < cfg.occupiedPct
            ? "occupied"
            : roll < cfg.occupiedPct + cfg.reservedPct
              ? "reserved"
              : "available";
        const tags: ParkingSpace["tags"] = [];
        if (row === "A" && i < 2) tags.push("accessible");
        if (side === 1 && i >= cfg.perRow - 2) tags.push("ev");
        spaces.push({
          id: `${locationId}-${number}`,
          number,
          row,
          status: bucket(`inactive:${locationId}:${number}`) === 7 ? "inactive" : status,
          x: SIDE + i * SPACE_W,
          y,
          w: SPACE_W,
          h: SPACE_H,
          facing: side === 0 ? "down" : "up",
          tags: tags.length ? tags : undefined,
        });
      }
    });
  }

  return {
    layout: {
      width,
      height,
      lanes,
      rowLabels,
      entrance: { x: SIDE / 2, y: 0 },
      exit: { x: SIDE + innerW + SIDE / 2, y: height },
    },
    spaces,
  };
}

interface LocationSeed {
  id: string;
  slug: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  type: ParkingType;
  open: string;
  close: string;
  allDay: boolean;
  pricePerHour: number;
  operatorName: string;
  description: string;
  features: string[];
  lot: LotConfig;
}

const SEEDS: LocationSeed[] = [
  {
    id: "loc-garaza-centar",
    slug: "garaza-centar",
    name: "Garaža Centar",
    address: "Demo lokacija, uže gradsko jezgro",
    district: "Centar",
    latitude: 43.1372,
    longitude: 20.5141,
    type: "garage",
    open: "00:00",
    close: "24:00",
    allDay: true,
    pricePerHour: 100,
    operatorName: "Demo operater Centar",
    description:
      "Natkrivena garaža u blizini pešačke zone. Ulaz sa rampom i kamerom za prepoznavanje tablica (planirano).",
    features: ["Natkriveno", "Video nadzor", "Punjač za EV", "Mesta za OSI"],
    lot: { rows: ["A", "B", "C", "D"], perRow: 14, occupiedPct: 60, reservedPct: 12 },
  },
  {
    id: "loc-gradski-park",
    slug: "parking-gradski-park",
    name: "Parking Gradski park",
    address: "Demo lokacija, kod gradskog parka",
    district: "Centar",
    latitude: 43.1393,
    longitude: 20.5098,
    type: "open",
    open: "06:00",
    close: "23:00",
    allDay: false,
    pricePerHour: 60,
    operatorName: "Demo operater Centar",
    description: "Otvoreni parking pogodan za kraće posete centru i šetnju parkom.",
    features: ["Otvoreno", "Mesta za OSI"],
    lot: { rows: ["A", "B", "C", "D"], perRow: 10, occupiedPct: 45, reservedPct: 8 },
  },
  {
    id: "loc-bolnica",
    slug: "parking-kod-bolnice",
    name: "Parking kod bolnice",
    address: "Demo lokacija, zona zdravstvenih ustanova",
    district: "Jug",
    latitude: 43.1324,
    longitude: 20.5172,
    type: "open",
    open: "00:00",
    close: "24:00",
    allDay: true,
    pricePerHour: 80,
    operatorName: "Demo operater Jug",
    description: "Parking za posetioce, otvoren non-stop. Tokom prepodneva popunjenost je najveća.",
    features: ["Non-stop", "Mesta za OSI", "Video nadzor"],
    lot: { rows: ["A", "B"], perRow: 18, occupiedPct: 78, reservedPct: 10 },
  },
  {
    id: "loc-lug",
    slug: "privatni-parking-lug",
    name: "Privatni parking Lug",
    address: "Demo lokacija, stambena zona",
    district: "Sever",
    latitude: 43.1428,
    longitude: 20.5196,
    type: "private",
    open: "07:00",
    close: "22:00",
    allDay: false,
    pricePerHour: 50,
    operatorName: "Demo privatni operater",
    description: "Manji ograđeni parking u privatnom vlasništvu, sa čuvarem tokom radnog vremena.",
    features: ["Ograđeno", "Čuvar"],
    lot: { rows: ["A", "B"], perRow: 12, occupiedPct: 30, reservedPct: 6 },
  },
  {
    id: "loc-sportski-centar",
    slug: "garaza-sportski-centar",
    name: "Garaža Sportski centar",
    address: "Demo lokacija, kod sportske hale",
    district: "Zapad",
    latitude: 43.1302,
    longitude: 20.5058,
    type: "garage",
    open: "06:00",
    close: "24:00",
    allDay: false,
    pricePerHour: 90,
    operatorName: "Demo operater Zapad",
    description: "Dvoetažna garaža koja se puni pred utakmice i događaje u hali.",
    features: ["Natkriveno", "Video nadzor", "Punjač za EV"],
    lot: { rows: ["A", "B", "C", "D", "E", "F"], perRow: 12, occupiedPct: 34, reservedPct: 6 },
  },
  {
    id: "loc-autobuska",
    slug: "parking-autobuska-stanica",
    name: "Parking Autobuska stanica",
    address: "Demo lokacija, kod autobuske stanice",
    district: "Sever",
    latitude: 43.1446,
    longitude: 20.5079,
    type: "open",
    open: "05:00",
    close: "23:00",
    allDay: false,
    pricePerHour: 70,
    operatorName: "Demo operater Jug",
    description: "Parking za putnike i one koji dočekuju autobuske linije.",
    features: ["Otvoreno", "Video nadzor"],
    lot: { rows: ["A", "B", "C", "D"], perRow: 12, occupiedPct: 68, reservedPct: 10 },
  },
];

export const DEMO_LOCATIONS: ParkingLocation[] = SEEDS.map((s) => {
  const { layout, spaces } = buildLot(s.id, s.lot);
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    address: s.address,
    district: s.district,
    latitude: s.latitude,
    longitude: s.longitude,
    type: s.type,
    openingHours: { allDay: s.allDay, open: s.open, close: s.close },
    pricePerHour: s.pricePerHour,
    operatorName: s.operatorName,
    description: s.description,
    features: s.features,
    isDemo: true,
    isActive: true,
    layout,
    spaces,
  };
});

/** Vehicles saved on the demo customer profile. */
export const DEMO_VEHICLES: Vehicle[] = [
  { id: "veh-1", registrationNumber: "NP-123-AB", vehicleName: "Volkswagen Golf", description: "Sivi" },
  { id: "veh-2", registrationNumber: "NP-456-CD", vehicleName: "Škoda Octavia" },
];
