import type { Metadata } from "next";
import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";

export const metadata: Metadata = { title: "Les thèmes" };

export default function PageThemes() {
  const p = pages.themes;
  return (
    <div className="conteneur-lecture">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
    </div>
  );
}
