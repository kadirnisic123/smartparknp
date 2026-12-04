import type { ReservationStatus } from "@/lib/types";

export interface LocalReservation {
  code: string;
  spaceId: string;
  spaceNumber: string;
  locationName: string;
  registrationNumber: string;
  vehicleName?: string;
  start: Date;
  end: Date;
  durationMinutes: number;
  price: number;
  status: ReservationStatus;
  createdAt: Date;
}
