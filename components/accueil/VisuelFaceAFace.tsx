"use client";

import { useEffect, useState } from "react";
import { melanger } from "@/lib/hasard";
import styles from "./Triptyque.module.css";

export type CandidatVisuel = { slug: string; nom: string; nomTri: string; initiales: string; photo: string | null };

/**
 * Deux candidats tirés au sort à chaque visite, placés par ordre alphabétique (règle du Face-à-face).
 * Avant le tirage, deux surfaces neutres.
 */
export function VisuelFaceAFace({ candidats }: { candidats: CandidatVisuel[] }) {
  const [paire, setPaire] = useState<CandidatVisuel[] | null>(null);

  useEffect(() => {
    setPaire(
      melanger(candidats)
        .slice(0, 2)
        .sort((a, b) => a.nomTri.localeCompare(b.nomTri, "fr")),
    );
  }, [candidats]);

  const formes = [
    { forme: "polygon(0 0, 54% 0, 46% 100%, 0 100%)", cadre: { left: "0%", width: "56%" } },
    { forme: "polygon(55% 0, 100% 0, 100% 100%, 47% 100%)", cadre: { left: "44%", width: "56%" } },
  ];

  return (
    <div className={styles.visuel} aria-hidden="true">
      {formes.map(({ forme, cadre }, i) => {
        const c = paire?.[i];
        return (
          <div key={i} className={styles.bande} style={{ clipPath: forme }}>
            <div className={styles.cadrePhoto} style={cadre}>
              {c?.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- export statique
                <img src={c.photo} alt="" />
              ) : c ? (
                <span className={styles.initiales}>{c.initiales}</span>
              ) : null}
            </div>
          </div>
        );
      })}
      <span className={styles.vs}>vs</span>
    </div>
  );
}
