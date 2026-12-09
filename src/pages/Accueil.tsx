import { BlocVerifier } from "@/components/accueil/BlocVerifier";
import { Spectre } from "@/components/accueil/Spectre";
import { Triptyque } from "@/components/accueil/Triptyque";
import { BandeauFictif } from "@/components/commun/BandeauFictif";
import { spectre } from "@/data/accueil";
import { pages } from "@/data/site";
import styles from "./Accueil.module.css";

export function Accueil() {
  const p = pages.accueil;
  return (
    <div className={styles.accueil}>
      {spectre.fictif && <BandeauFictif texte={spectre.textes.bandeau} />}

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
        <Spectre />
      </section>

      <div className={styles.section}>
        <BlocVerifier />
      </div>

      <div className={`${styles.section} ${styles.large}`}>
        <Triptyque />
      </div>
    </div>
  );
}
