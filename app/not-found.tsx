import Link from "next/link";
import { EnTete } from "@/components/commun/EnTete";
import { PiedDePage } from "@/components/commun/PiedDePage";
import { TetePage } from "@/components/commun/TetePage";

export default function PageIntrouvable() {
  return (
    <div className="ambiance" data-ambiance="claire">
      <EnTete />
      <main id="contenu" tabIndex={-1}>
        <div className="conteneur-lecture">
          <TetePage surtitre="Erreur 404" titre="Cette page n’existe pas" />
          <p>
            <Link href="/">Revenir à l’accueil</Link>
          </p>
        </div>
      </main>
      <PiedDePage />
    </div>
  );
}
