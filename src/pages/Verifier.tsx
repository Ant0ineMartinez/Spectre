import { useState } from "react";
import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";
import { reprendrePhrase } from "@/lib/phrase-en-attente";

export function Verifier() {
  const p = pages.verifier;
  const [phrase] = useState(reprendrePhrase);
  return (
    <div className="conteneur-lecture">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      {phrase ? <p>« {phrase} »</p> : null}
      <p className="en-construction">{pages.enConstruction} : saisie, reformulation, réponse (étape 5).</p>
    </div>
  );
}
