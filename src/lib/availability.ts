import type { LocationAvailability, ParkingSpace } from "./types";

export function availabilityOf(location: { spaces: Pick<ParkingSpace, "status">[] }): LocationAvailability {
  const counts = { total: 0, available: 0, occupied: 0, reserved: 0 };
  for (const s of location.spaces) {
    if (s.status === "inactive") continue;
    counts.total++;
    counts[s.status]++;
  }
  return counts;
}
