import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/site-header";
import { DiscoveryView } from "@/components/discovery/discovery-view";
import { summarize } from "@/components/parking/location-summary";
import { getLocations } from "@/lib/data";

export const metadata: Metadata = { title: "Parking lokacije" };

export default async function ParkingPage({ searchParams }: { searchParams: Promise<{ lokacija?: string }> }) {
  const [{ lokacija }, locations] = await Promise.all([searchParams, getLocations()]);
  return (
    <>
      <SiteHeader variant="app" />
      <main>
        <DiscoveryView locations={locations.map(summarize)} initialSlug={lokacija} />
      </main>
    </>
  );
}
