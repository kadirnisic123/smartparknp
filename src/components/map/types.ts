export interface MapLocation {
  id: string;
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
  available: number;
  total: number;
  pricePerHour: number;
}

export interface ParkingMapProps {
  locations: MapLocation[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Allow scroll-wheel zoom (off for embedded previews) */
  scrollZoom?: boolean;
  userPosition?: { lat: number; lng: number } | null;
  zoom?: number;
  className?: string;
}
