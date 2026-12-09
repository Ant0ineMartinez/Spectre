import type { Metadata } from "next";
import Link from "next/link";
import { TetePage } from "@/components/commun/TetePage";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";

export const metadata: Metadata = { title: "Les candidats" };

export default function PageCandidats() {
  const p = pages.candidats;
  const triees = [...fiches].sort((a, b) => a.nomTri.localeCompare(b.nomTri, "fr"));
  return (
    <div className="conteneur">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <ul>
        {triees.map((f) => (
          <li key={f.slug}>
            <Link href={`/candidats/${f.slug}/`}>{f.nomAffiche}</Link> · {f.partiCourt}
          </li>
        ))}
      </ul>
      <p className="en-construction">{pages.enConstruction} : liste des fiches (étape 3).</p>
    </div>
  );
}
