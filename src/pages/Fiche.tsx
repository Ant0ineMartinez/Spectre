import { TetePage } from "@/components/commun/TetePage";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { Introuvable } from "./Introuvable";

export function Fiche({ slug }: { slug: string }) {
  const fiche = fiches.find((f) => f.slug === slug);
  if (!fiche) return <Introuvable />;
  return (
    <div className="conteneur">
      <TetePage surtitre={fiche.parti} titre={fiche.titre} intro={fiche.chapeau} />
      <p className="en-construction">
        {pages.enConstruction} : fiche complète de {fiche.nomAffiche} (étape 3).
      </p>
    </div>
  );
}
