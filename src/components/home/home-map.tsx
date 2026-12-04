"use client";

import { useRouter } from "next/navigation";
import { MapClient } from "@/components/map/map-client";
import type { MapLocation } from "@/components/map/types";

export function HomeMap({ locations }: { locations: MapLocation[] }) {
  const router = useRouter();
  return (
    <MapClient
      locations={locations}
      scrollZoom={false}
      zoom={15}
      onSelect={(id) => {
        const loc = locations.find((l) => l.id === id);
        if (loc) router.push(`/parking?lokacija=${loc.slug}`);
      }}
    />
  );
}
