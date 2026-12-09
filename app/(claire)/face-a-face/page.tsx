import type { Metadata } from "next";
import { BandeauFictif } from "@/components/commun/BandeauFictif";
import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";

export const metadata: Metadata = { title: "Face-à-face" };

export default function PageFaceAFace() {
  const p = pages.faceAFace;
  return (
    <>
      <BandeauFictif />
      <div className="conteneur">
        <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
        <p className="en-construction">
          {pages.enConstruction} : sélecteur, thèmes et comparaison (étape 6, après le doc de décisions du Face-à-face).
        </p>
      </div>
    </>
  );
}
