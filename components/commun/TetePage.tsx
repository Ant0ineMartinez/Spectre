import type { ReactNode } from "react";
import styles from "./TetePage.module.css";

type Props = {
  surtitre: string;
  titre: string;
  intro?: string;
  children?: ReactNode;
};

/** En-tête de contenu des pages claires : surtitre, titre h1, chapeau. */
export function TetePage({ surtitre, titre, intro, children }: Props) {
  return (
    <div className={styles.tete}>
      <p className={styles.surtitre}>{surtitre}</p>
      <h1 className={styles.titre}>{titre}</h1>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
      {children}
    </div>
  );
}
