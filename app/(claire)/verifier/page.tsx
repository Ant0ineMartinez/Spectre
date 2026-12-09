import type { Metadata } from "next";
import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";

export const metadata: Metadata = { title: "On m’a dit que…" };

export default function PageVerifier() {
  const p = pages.verifier;
  return (
    <div className="conteneur-lecture">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <p className="en-construction">{pages.enConstruction} : saisie, reformulation, réponse (étape 5).</p>
    </div>
  );
}
