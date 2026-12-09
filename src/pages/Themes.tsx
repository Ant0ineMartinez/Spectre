import { TetePage } from "@/components/commun/TetePage";
import { pages } from "@/data/site";

export function Themes() {
  const p = pages.themes;
  return (
    <div className="conteneur-lecture">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
    </div>
  );
}
