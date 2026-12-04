// Data access layer. Pages and components read data only through these
// functions. Milestone 1 serves the demonstration fixtures; milestone 2 swaps
// the bodies for Netlify Database queries without touching the UI.
import { DEMO_LOCATIONS, DEMO_VEHICLES } from "./fixtures";
import { availabilityOf } from "./availability";
import type { ParkingLocation, PlatformStats, Vehicle } from "./types";

export { availabilityOf };

export async function getLocations(): Promise<ParkingLocation[]> {
  return DEMO_LOCATIONS.filter((l) => l.isActive);
}

export async function getLocationBySlug(slug: string): Promise<ParkingLocation | null> {
  return DEMO_LOCATIONS.find((l) => l.slug === slug && l.isActive) ?? null;
}

export async function getSavedVehicles(): Promise<Vehicle[]> {
  return DEMO_VEHICLES;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const locations = await getLocations();
  let totalSpaces = 0;
  let availableSpaces = 0;
  let activeReservations = 0;
  for (const l of locations) {
    const a = availabilityOf(l);
    totalSpaces += a.total;
    availableSpaces += a.available;
    activeReservations += a.reserved;
  }
  return { totalSpaces, availableSpaces, activeReservations, locationCount: locations.length };
}
