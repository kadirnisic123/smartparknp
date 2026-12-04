"use client";

import dynamic from "next/dynamic";
import type { ParkingMapProps } from "./types";

// Leaflet touches `window`, so the map renders on the client only.
const ParkingMap = dynamic(() => import("./parking-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm text-muted">
      Učitavanje mape…
    </div>
  ),
});

export function MapClient(props: ParkingMapProps) {
  return <ParkingMap {...props} />;
}
