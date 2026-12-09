import type { Metadata } from "next";
import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";

export const metadata: Metadata = { title: "Les candidats" };

export default function PageCandidats() {
  const p = pages.candidats;
  return (
    <div className="conteneur">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <p className="en-construction">{pages.enConstruction} : liste des fiches (étape 3).</p>
    </div>
  );
}
