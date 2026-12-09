import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { site } from "@/data/site";
import { policeTexte, policeTitres } from "./fonts";
import "@/styles/base.css";

export const metadata: Metadata = {
  title: { default: site.nom, template: `%s · ${site.nom}` },
  description: site.description,
  // Version locale de travail : rien ne doit être indexé.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${policeTitres.variable} ${policeTexte.variable}`}>
      <body>{children}</body>
    </html>
  );
}
