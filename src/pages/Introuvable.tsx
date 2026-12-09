import { TetePage } from "@/components/commun/TetePage";
import { liens } from "@/lib/routes";

export function Introuvable() {
  return (
    <div className="conteneur-lecture">
      <TetePage surtitre="Erreur" titre="Cette page n’existe pas" />
      <p>
        <a href={liens.accueil}>Revenir à l’accueil</a>
      </p>
    </div>
  );
}
