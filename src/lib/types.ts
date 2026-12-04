// Domain types shared across the app. They mirror the planned database
// tables (see PLAN.md) so fixtures can later be swapped for real queries.

export type ParkingType = "garage" | "open" | "private";

/** Physical/booking state of a single parking space. */
export type SpaceStatus = "available" | "occupied" | "reserved" | "inactive";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"
  | "expired";

export type PaymentMethod = "pay_at_location";

export interface OpeningHours {
  /** true when the facility never closes */
  allDay: boolean;
  /** "HH:MM" in Europe/Belgrade */
  open: string;
  close: string;
}

/** Side of the space that faces the driving lane (where cars enter). */
export type SpaceFacing = "up" | "down";

export interface ParkingSpace {
  id: string;
  number: string; // e.g. "A-12"
  row: string; // e.g. "A"
  status: SpaceStatus;
  /** Layout position in SVG viewBox units */
  x: number;
  y: number;
  w: number;
  h: number;
  facing: SpaceFacing;
  /** Optional attributes shown in the detail panel */
  tags?: ("ev" | "accessible" | "wide")[];
}

export interface LotLane {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Direction of travel, drawn as arrows */
  flow: "left" | "right" | "up" | "down";
}

export interface LotLayout {
  width: number;
  height: number;
  lanes: LotLane[];
  entrance: { x: number; y: number };
  exit: { x: number; y: number };
  rowLabels: { label: string; x: number; y: number }[];
}

export interface ParkingLocation {
  id: string;
  slug: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  type: ParkingType;
  openingHours: OpeningHours;
  pricePerHour: number; // RSD
  operatorName: string;
  description: string;
  features: string[];
  isDemo: boolean;
  isActive: boolean;
  layout: LotLayout;
  spaces: ParkingSpace[];
}

export interface LocationAvailability {
  total: number;
  available: number;
  occupied: number;
  reserved: number;
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  vehicleName: string;
  description?: string;
}

export interface PlatformStats {
  totalSpaces: number;
  availableSpaces: number;
  activeReservations: number;
  locationCount: number;
}
