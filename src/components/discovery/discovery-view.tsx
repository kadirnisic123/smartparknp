"use client";

import { useEffect, useMemo, useState } from "react";
import { Car, List, LocateFixed, Map as MapIcon, Search, SlidersHorizontal, Warehouse, Lock, Trees } from "lucide-react";
import { MapClient } from "@/components/map/map-client";
import type { MapLocation } from "@/components/map/types";
import { AvailabilityBadge, AvailabilityBar, DemoBadge } from "@/components/parking/availability-bar";
import type { LocationSummary } from "@/components/parking/location-summary";
import { LocationDetail } from "./location-detail";
import { distanceKm, NOVI_PAZAR_CENTER } from "@/lib/geo";
import { formatDistance, formatRSD } from "@/lib/format";
import { hoursLabel, PARKING_TYPE_LABEL } from "@/lib/labels";
import type { ParkingType } from "@/lib/types";
import { cn } from "@/lib/cn";

type SortKey = "distance" | "price" | "available";
const TYPE_ICON: Record<ParkingType, typeof Car> = { garage: Warehouse, open: Trees, private: Lock };
const DISTANCES = [
  { v: 0, label: "Bilo koja" },
  { v: 0.5, label: "do 500 m" },
  { v: 1, label: "do 1 km" },
  { v: 2, label: "do 2 km" },
];

export function DiscoveryView({ locations, initialSlug }: { locations: LocationSummary[]; initialSlug?: string }) {
  const maxPriceAll = Math.max(...locations.map((l) => l.pricePerHour));
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [maxPrice, setMaxPrice] = useState(maxPriceAll);
  const [maxDistance, setMaxDistance] = useState(0);
  const [types, setTypes] = useState<Set<ParkingType>>(new Set());
  const [sort, setSort] = useState<SortKey>("distance");
  const [selectedId, setSelectedId] = useState<string | null>(
    () => locations.find((l) => l.slug === initialSlug)?.id ?? null,
  );
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoState, setGeoState] = useState<"idle" | "loading" | "denied">("idle");
  const [mobileView, setMobileView] = useState<"list" | "map">(initialSlug ? "map" : "list");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const origin = userPos ?? NOVI_PAZAR_CENTER;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return locations
      .map((l) => ({ l, d: distanceKm(origin, { lat: l.latitude, lng: l.longitude }) }))
      .filter(({ l, d }) => {
        if (q && !`${l.name} ${l.address} ${l.district}`.toLowerCase().includes(q)) return false;
        if (onlyAvailable && l.availability.available === 0) return false;
        if (l.pricePerHour > maxPrice) return false;
        if (maxDistance && d > maxDistance) return false;
        if (types.size && !types.has(l.type)) return false;
        return true;
      })
      .sort((a, b) =>
        sort === "distance"
          ? a.d - b.d
          : sort === "price"
            ? a.l.pricePerHour - b.l.pricePerHour
            : b.l.availability.available - a.l.availability.available,
      );
  }, [locations, query, onlyAvailable, maxPrice, maxDistance, types, sort, origin]);

  const mapLocations: MapLocation[] = rows.map(({ l }) => ({
    id: l.id,
    slug: l.slug,
    name: l.name,
    latitude: l.latitude,
    longitude: l.longitude,
    available: l.availability.available,
    total: l.availability.total,
    pricePerHour: l.pricePerHour,
  }));

  const selected = rows.find((r) => r.l.id === selectedId) ?? null;
  const activeFilterCount =
    Number(onlyAvailable) + Number(maxPrice < maxPriceAll) + Number(maxDistance > 0) + Number(types.size > 0);

  // Keep the URL shareable: ?lokacija=<slug>
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set("lokacija", selected.l.slug);
    else url.searchParams.delete("lokacija");
    window.history.replaceState(window.history.state, "", url);
  }, [selected]);

  function select(id: string) {
    setSelectedId(id);
    setMobileView("map");
  }

  function locate() {
    if (!("geolocation" in navigator)) return setGeoState("denied");
    setGeoState("loading");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setUserPos({ lat: p.coords.latitude, lng: p.coords.longitude });
        setGeoState("idle");
      },
      () => setGeoState("denied"),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function resetFilters() {
    setOnlyAvailable(false);
    setMaxPrice(maxPriceAll);
    setMaxDistance(0);
    setTypes(new Set());
    setQuery("");
  }

  const toggleType = (t: ParkingType) =>
    setTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });

  return (
    <div className="grid h-[calc(100dvh-4rem)] lg:grid-cols-[420px_1fr]">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex min-h-0 flex-col border-r border-line bg-surface",
          mobileView === "map" && "hidden lg:flex",
        )}
      >
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold text-navy">Parking lokacije</h1>
            <span className="text-xs text-muted">{rows.length} od {locations.length}</span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pretraži po nazivu, adresi ili delu grada"
              className="input pl-9"
              aria-label="Pretraga parking lokacija"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={cn("btn btn-outline btn-sm", filtersOpen && "border-navy")}
              aria-expanded={filtersOpen}
              aria-controls="filters"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filteri
              {activeFilterCount > 0 && (
                <span className="grid h-4 min-w-4 place-items-center rounded-sm bg-navy px-1 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <label className="sr-only" htmlFor="sort">Sortiraj</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="input h-8 w-auto py-0 text-[13px]"
            >
              <option value="distance">Najbliže</option>
              <option value="price">Najjeftinije</option>
              <option value="available">Najviše slobodnih</option>
            </select>
            <button
              type="button"
              onClick={locate}
              className="btn btn-ghost btn-sm ml-auto px-2"
              title="Koristi moju lokaciju"
              aria-label="Koristi moju lokaciju za udaljenost"
            >
              <LocateFixed className={cn("h-4 w-4", userPos && "text-brand", geoState === "loading" && "animate-pulse")} />
            </button>
          </div>
          <p className="text-xs text-muted">
            {geoState === "denied"
              ? "Lokacija nije dostupna — udaljenost se računa od centra grada."
              : userPos
                ? "Udaljenost od vaše trenutne lokacije."
                : "Udaljenost od centra grada."}
          </p>

          {filtersOpen && (
            <div id="filters" className="sp-in space-y-4 rounded-md border border-line bg-canvas p-3">
              <label className="flex items-center justify-between gap-3 text-sm">
                <span>Samo sa slobodnim mestima</span>
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
              </label>
              <div>
                <div className="flex justify-between text-sm">
                  <label htmlFor="price">Najviše po satu</label>
                  <span className="font-mono text-[13px]">{formatRSD(maxPrice)}</span>
                </div>
                <input
                  id="price"
                  type="range"
                  min={30}
                  max={maxPriceAll}
                  step={10}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-2 w-full accent-[#2563EB]"
                />
              </div>
              <fieldset>
                <legend className="text-sm">Udaljenost</legend>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {DISTANCES.map((d) => (
                    <button
                      key={d.v}
                      type="button"
                      onClick={() => setMaxDistance(d.v)}
                      aria-pressed={maxDistance === d.v}
                      className={cn(
                        "rounded-sm border px-1 py-1.5 text-xs",
                        maxDistance === d.v ? "border-navy bg-navy text-white" : "border-line bg-surface hover:border-line-strong",
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm">Tip parkinga</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(Object.keys(PARKING_TYPE_LABEL) as ParkingType[]).map((t) => {
                    const Icon = TYPE_ICON[t];
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleType(t)}
                        aria-pressed={types.has(t)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-sm border px-2 py-1.5 text-xs",
                          types.has(t) ? "border-navy bg-navy text-white" : "border-line bg-surface hover:border-line-strong",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" /> {PARKING_TYPE_LABEL[t]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <button type="button" onClick={resetFilters} className="text-xs font-medium text-brand hover:underline">
                Poništi filtere
              </button>
            </div>
          )}
        </div>

        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto pb-16 lg:pb-0">
          {rows.length === 0 && (
            <li className="px-6 py-14 text-center">
              <p className="font-medium">Nema lokacija za izabrane filtere</p>
              <p className="mt-1 text-sm text-muted">Proširite pretragu ili poništite filtere.</p>
              <button type="button" onClick={resetFilters} className="btn btn-outline btn-sm mt-4">
                Poništi filtere
              </button>
            </li>
          )}
          {rows.map(({ l, d }) => {
            const Icon = TYPE_ICON[l.type];
            const isSel = l.id === selectedId;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => select(l.id)}
                  aria-current={isSel ? "true" : undefined}
                  className={cn(
                    "relative block w-full px-4 py-4 text-left transition-colors hover:bg-canvas",
                    isSel && "bg-brand-50/60 hover:bg-brand-50/60",
                  )}
                >
                  {isSel && <span className="absolute inset-y-0 left-0 w-0.5 bg-brand" />}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">{l.name}</span>
                        {l.isDemo && <DemoBadge />}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
                        <Icon className="h-3.5 w-3.5" /> {PARKING_TYPE_LABEL[l.type]} · {formatDistance(d)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-semibold">{formatRSD(l.pricePerHour)}</p>
                      <p className="text-[11px] text-muted">po satu</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <AvailabilityBadge available={l.availability.available} total={l.availability.total} />
                    <AvailabilityBar a={l.availability} className="flex-1" />
                    <span className="font-mono text-xs text-muted">{l.availability.total}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted">{hoursLabel(l.openingHours)}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Map */}
      <section
        aria-label="Mapa parking lokacija"
        className={cn("relative min-h-0", mobileView === "list" && "hidden lg:block")}
      >
        <MapClient
          locations={mapLocations}
          selectedId={selectedId}
          onSelect={select}
          userPosition={userPos}
          zoom={15}
        />
        {selected && (
          <div className="panel absolute inset-x-2 bottom-16 z-[1000] max-h-[70%] shadow-[var(--shadow-panel)] lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-4 lg:max-h-[calc(100%-2rem)] lg:w-[360px] flex flex-col">
            <LocationDetail location={selected.l} distance={selected.d} onClose={() => setSelectedId(null)} />
          </div>
        )}
      </section>

      {/* Mobile view switch */}
      <div className="fixed inset-x-0 bottom-4 z-[1050] flex justify-center lg:hidden">
        <div className="flex rounded-md border border-line bg-surface p-1 shadow-[var(--shadow-panel)]">
          <button
            type="button"
            onClick={() => setMobileView("list")}
            aria-pressed={mobileView === "list"}
            className={cn("btn btn-sm", mobileView === "list" ? "btn-dark" : "btn-ghost")}
          >
            <List className="h-4 w-4" /> Lista
          </button>
          <button
            type="button"
            onClick={() => setMobileView("map")}
            aria-pressed={mobileView === "map"}
            className={cn("btn btn-sm", mobileView === "map" ? "btn-dark" : "btn-ghost")}
          >
            <MapIcon className="h-4 w-4" /> Mapa
          </button>
        </div>
      </div>
    </div>
  );
}
