import type { ReactNode } from "react";
import { EnTete } from "@/components/commun/EnTete";
import { PiedDePage } from "@/components/commun/PiedDePage";

/** Ambiance claire : toutes les pages intérieures. */
export default function LayoutClaire({ children }: { children: ReactNode }) {
  return (
    <div className="ambiance" data-ambiance="claire">
      <EnTete />
      <main id="contenu" tabIndex={-1}>
        {children}
      </main>
      <PiedDePage />
    </div>
  );
}
