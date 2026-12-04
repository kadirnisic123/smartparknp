import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/site-header";
import { LotViewer } from "@/components/lot/lot-viewer";
import { getLocationBySlug, getLocations, getSavedVehicles } from "@/lib/data";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const locations = await getLocations();
  return locations.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const location = await getLocationBySlug(slug);
  return { title: location ? `${location.name} — raspored mesta` : "Lokacija nije pronađena" };
}

export default async function LocationPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [location, vehicles] = await Promise.all([getLocationBySlug(slug), getSavedVehicles()]);
  if (!location) notFound();
  return (
    <>
      <SiteHeader variant="app" />
      <main>
        <LotViewer location={location} vehicles={vehicles} />
      </main>
    </>
  );
}
