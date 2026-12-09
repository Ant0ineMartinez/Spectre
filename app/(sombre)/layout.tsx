import type { ReactNode } from "react";
import { Halos } from "@/components/accueil/Halos";
import { EnTete } from "@/components/commun/EnTete";
import { PiedDePage } from "@/components/commun/PiedDePage";

/** Ambiance sombre : l'accueil. */
export default function LayoutSombre({ children }: { children: ReactNode }) {
  return (
    <div className="ambiance" data-ambiance="sombre">
      <Halos />
      <EnTete />
      <main id="contenu" tabIndex={-1}>
        {children}
      </main>
      <PiedDePage />
    </div>
  );
}
