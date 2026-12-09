import { BlocVerifier } from "@/components/accueil/BlocVerifier";
import { Spectre } from "@/components/accueil/Spectre";
import { Triptyque } from "@/components/accueil/Triptyque";
import { BandeauFictif } from "@/components/commun/BandeauFictif";
import { spectre } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { initiales } from "@/lib/format";
import styles from "./Accueil.module.css";

const photoDe = (slug?: string) => fiches.find((f) => f.slug === slug)?.photos[0]?.fichier ?? null;

export function Accueil() {
  const p = pages.accueil;
  const photosSpectre = Object.fromEntries(spectre.candidats.map((c) => [c.id, photoDe(c.photoDe)]));
  const candidatsFiches = [...fiches]
    .sort((a, b) => a.nomTri.localeCompare(b.nomTri, "fr"))
    .map((f) => ({
      slug: f.slug,
      nom: f.nomAffiche,
      nomTri: f.nomTri,
      initiales: initiales(f.nomAffiche),
      photo: f.photos[0]?.fichier ?? null,
    }));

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
        <Spectre photos={photosSpectre} />
      </section>

      <div className={styles.section}>
        <BlocVerifier />
      </div>

      <div className={`${styles.section} ${styles.large}`}>
        <Triptyque candidats={candidatsFiches} />
      </div>
    </div>
  );
}
