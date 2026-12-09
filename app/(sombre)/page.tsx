import { pages } from "@/data/site";
import styles from "./accueil.module.css";

export default function Accueil() {
  const p = pages.accueil;
  return (
    <div className={styles.accueil}>
      <section className={styles.accroche}>
        <p className={styles.surtitre}>{p.surtitre}</p>
        <h1 className={styles.titre}>{p.titre}</h1>
        <p className={styles.baseline}>
          {p.baseline.map((ligne, i) => (
            <span key={ligne} className={i === p.baseline.length - 1 ? styles.fort : undefined}>
              {ligne}
            </span>
          ))}
        </p>
      </section>
      <section className={styles.provisoire}>
        <p className="en-construction">{pages.enConstruction} : orbites, « On m’a dit que » et triptyque (étape 4).</p>
      </section>
    </div>
  );
}
