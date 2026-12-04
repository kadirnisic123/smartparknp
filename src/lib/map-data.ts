import type { MapLocation } from "@/components/map/types";
import { availabilityOf } from "./data";
import type { ParkingLocation } from "./types";

export function toMapLocation(l: ParkingLocation): MapLocation {
  const a = availabilityOf(l);
  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    latitude: l.latitude,
    longitude: l.longitude,
    available: a.available,
    total: a.total,
    pricePerHour: l.pricePerHour,
  };
}
