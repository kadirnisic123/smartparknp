import type { ParkingType, SpaceStatus } from "./types";

export const PARKING_TYPE_LABEL: Record<ParkingType, string> = {
  garage: "Garaža",
  open: "Otvoreni parking",
  private: "Privatni parking",
};

export const SPACE_STATUS_LABEL: Record<SpaceStatus, string> = {
  available: "Slobodno",
  occupied: "Zauzeto",
  reserved: "Rezervisano",
  inactive: "Van upotrebe",
};

export function hoursLabel(h: { allDay: boolean; open: string; close: string }): string {
  return h.allDay ? "Non-stop (00–24 h)" : `${h.open}–${h.close}`;
}
