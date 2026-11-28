import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/sora";
import "@fontsource-variable/inter";
import { getConfiguredSiteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getConfiguredSiteUrl()),
  title: {
    default: "AFRILEO AI — La suite IA qui forme, crée et propulse l'Afrique",
    template: "%s · AFRILEO AI",
  },
  description:
    "AFRILEO AI réunit un professeur IA personnel, des examens blancs, la répétition espacée et un studio créatif complet (affiches, pubs, sites web, voix off) — pensé pour l'Afrique, dès 0 FCFA.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "AFRILEO AI — La suite IA qui forme, crée et propulse l'Afrique",
    description:
      "Professeur IA vocal, examens blancs, révisions espacées, studio créatif et marketplace — un seul abonnement en FCFA, payable par Orange Money, MTN MoMo et Wave.",
    type: "website",
    locale: "fr_FR",
    siteName: "AFRILEO AI",
    images: [{ url: "/images/hero.jpg", width: 1280, height: 720, alt: "AFRILEO AI — apprendre et créer avec l'IA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AFRILEO AI — Studio + Academy",
    description: "L'IA qui enseigne, crée et fait grandir l'Afrique. Dès 0 FCFA.",
    images: ["/images/hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#070b14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-night text-snow antialiased">{children}</body>
    </html>
  );
}