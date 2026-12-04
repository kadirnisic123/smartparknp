import Link from "next/link";
import { SiteHeader } from "@/components/site/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-navy">Stranica nije pronađena</h1>
        <p className="mt-2 text-slate-600">Lokacija ili stranica koju tražite ne postoji ili više nije aktivna.</p>
        <Link href="/parking" className="btn btn-primary mt-6">Pogledaj parking lokacije</Link>
      </main>
    </>
  );
}
