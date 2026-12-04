import type { Metadata, Viewport } from "next";
import { Lato, Montserrat, JetBrains_Mono } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const sans = Lato({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});
const heading = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Smart Park — Parking na dohvat ruke", template: "%s · Smart Park" },
  description:
    "Pronađite slobodno parking mesto u Novom Pazaru, rezervišite ga unapred i stignite bez nepotrebnog traženja parkinga.",
};

export const viewport: Viewport = { themeColor: "#004C97" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr-Latn" className={`${sans.variable} ${heading.variable} ${mono.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
