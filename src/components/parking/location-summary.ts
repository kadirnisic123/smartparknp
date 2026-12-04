import type { LocationAvailability, OpeningHours, ParkingType } from "@/lib/types";
import type { ParkingLocation } from "@/lib/types";
import { availabilityOf } from "@/lib/data";

/** Serializable location data passed from server pages to client views. */
export interface LocationSummary {
  id: string;
  slug: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  type: ParkingType;
  openingHours: OpeningHours;
  pricePerHour: number;
  operatorName: string;
  description: string;
  features: string[];
  isDemo: boolean;
  availability: LocationAvailability;
}

export function summarize(l: ParkingLocation): LocationSummary {
  const { layout: _layout, spaces: _spaces, isActive: _a, ...rest } = l;
  return { ...rest, availability: availabilityOf(l) };
}
