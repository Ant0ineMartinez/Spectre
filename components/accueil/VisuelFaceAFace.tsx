import { useEffect, useState } from "react";
import { Photo } from "@/components/commun/Photo";
import { melanger } from "@/lib/hasard";
import styles from "./Triptyque.module.css";

export type CandidatVisuel = { cle: string; nom: string; nomDeFamille: string; initiales: string; photo: string | null };

/**
 * Carte 02 (entrée 13) : deux candidats du premier plan qui ont une fiche, tirés au sort à chaque
 * visite, placés par ordre alphabétique (règle du Face-à-face). La page Face-à-face s'ouvre sur cette paire. Image coupée en diagonale, voile rouge à gauche et bleu
 * à droite. Avant le tirage, deux surfaces neutres.
 */
export function VisuelFaceAFace({ candidats, onTirage }: { candidats: CandidatVisuel[]; onTirage?: (cles: string[]) => void }) {
  const [paire, setPaire] = useState<CandidatVisuel[] | null>(null);

  useEffect(() => {
    const tirage = melanger(candidats)
      .slice(0, 2)
      .sort((a, b) => a.nomDeFamille.localeCompare(b.nomDeFamille, "fr"));
    setPaire(tirage);
    onTirage?.(tirage.map((c) => c.cle));
  }, [candidats]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {(["gauche", "droite"] as const).map((cote, i) => {
        const c = paire?.[i];
        return (
          <div key={cote} className={styles.duelMoitie} data-cote={cote}>
            {c ? <Photo src={c.photo} className={styles.duelPhoto} repli={<span className={styles.initiales}>{c.initiales}</span>} /> : null}
            <div className={styles.duelVoile} />
          </div>
        );
      })}
      <svg className={styles.duelCoupe} viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1="64" y1="0" x2="36" y2="100" />
      </svg>
      <div className={styles.duelLisere} data-cote="gauche" />
      <div className={styles.duelLisere} data-cote="droite" />
    </>
  );
}
