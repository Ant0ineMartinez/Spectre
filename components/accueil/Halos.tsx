import styles from "./Halos.module.css";

/** Halos flous bleu, blanc et rouge, animés en fond d'accueil. Décoratifs. */
export function Halos() {
  return (
    <div className={styles.halos} aria-hidden="true">
      <div className={`${styles.halo} ${styles.bleu}`} />
      <div className={`${styles.halo} ${styles.blanc}`} />
      <div className={`${styles.halo} ${styles.rouge}`} />
    </div>
  );
}
