import { TetePage } from "@/components/commun/TetePage";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { liens } from "@/lib/routes";

export function Candidats() {
  const p = pages.candidats;
  const triees = [...fiches].sort((a, b) => a.nomTri.localeCompare(b.nomTri, "fr"));
  return (
    <div className="conteneur">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <ul>
        {triees.map((f) => (
          <li key={f.slug}>
            <a href={liens.fiche(f.slug)}>{f.nomAffiche}</a> · {f.partiCourt}
          </li>
        ))}
      </ul>
      <p className="en-construction">{pages.enConstruction} : liste des fiches (étape 3).</p>
    </div>
  );
}
