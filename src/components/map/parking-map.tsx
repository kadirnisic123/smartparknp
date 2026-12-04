"use client";

import L from "leaflet";
import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { NOVI_PAZAR_CENTER } from "@/lib/geo";
import type { MapLocation, ParkingMapProps } from "./types";

function tone(available: number, total: number) {
  if (available === 0) return { bg: "#DC2626", ring: "#FEE2E2" };
  if (available / total < 0.2) return { bg: "#D97706", ring: "#FEF3C7" };
  return { bg: "#16A34A", ring: "#DCFCE7" };
}

function markerIcon(loc: MapLocation, selected: boolean) {
  const t = tone(loc.available, loc.total);
  const bg = selected ? "#14213D" : "#FFFFFF";
  const fg = selected ? "#FFFFFF" : "#0F172A";
  const html = `
    <div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 4px 8px rgba(15,23,42,.22))">
      <div style="display:flex;align-items:center;gap:6px;background:${bg};color:${fg};border:1px solid ${selected ? "#14213D" : "#CBD5E1"};border-radius:6px;padding:3px 7px 3px 3px;font:600 12px/1 var(--font-sans);white-space:nowrap">
        <span style="display:grid;place-items:center;width:20px;height:20px;border-radius:4px;background:${t.bg};color:#fff;font:700 11px/1 var(--font-sans)">P</span>
        <span style="font-family:var(--font-mono)">${loc.available}</span>
      </div>
      <div style="width:2px;height:8px;background:${selected ? "#14213D" : "#94A3B8"}"></div>
    </div>`;
  return L.divIcon({ html, className: "sp-marker", iconSize: [0, 0] });
}

function FlyToSelected({ locations, selectedId }: { locations: MapLocation[]; selectedId?: string | null }) {
  const map = useMap();
  useEffect(() => {
    const loc = locations.find((l) => l.id === selectedId);
    if (loc) map.flyTo([loc.latitude, loc.longitude], Math.max(map.getZoom(), 16), { duration: 0.6 });
  }, [selectedId, locations, map]);
  return null;
}

export default function ParkingMap({
  locations,
  selectedId,
  onSelect,
  scrollZoom = true,
  userPosition,
  zoom = 15,
  className,
}: ParkingMapProps) {
  const icons = useMemo(
    () => new Map(locations.map((l) => [l.id, markerIcon(l, l.id === selectedId)])),
    [locations, selectedId],
  );

  return (
    <MapContainer
      center={[NOVI_PAZAR_CENTER.lat, NOVI_PAZAR_CENTER.lng]}
      zoom={zoom}
      scrollWheelZoom={scrollZoom}
      className={className}
      style={{ height: "100%", width: "100%" }}
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> saradnici'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {locations.map((l) => (
        <Marker
          key={l.id}
          position={[l.latitude, l.longitude]}
          icon={icons.get(l.id)}
          keyboard
          title={`${l.name}: ${l.available} slobodnih od ${l.total}`}
          zIndexOffset={l.id === selectedId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect?.(l.id) }}
        />
      ))}
      {userPosition && (
        <CircleMarker
          center={[userPosition.lat, userPosition.lng]}
          radius={7}
          pathOptions={{ color: "#fff", weight: 2, fillColor: "#2563EB", fillOpacity: 1 }}
        >
          <Tooltip direction="top">Vaša lokacija</Tooltip>
        </CircleMarker>
      )}
      <FlyToSelected locations={locations} selectedId={selectedId} />
    </MapContainer>
  );
}
