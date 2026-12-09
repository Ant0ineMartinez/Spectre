import Link from "next/link";
import { triptyque as t } from "@/data/accueil";
import { VisuelFaceAFace, type CandidatVisuel } from "./VisuelFaceAFace";
import styles from "./Triptyque.module.css";

type Props = {
  /** Candidats qui ont une fiche, triés par ordre alphabétique. */
  candidats: CandidatVisuel[];
};

/** Bandes obliques : une par candidat, dans l'ordre alphabétique. La photo est centrée dans sa bande. */
function bandes(n: number) {
  const pas = 100 / n;
  const biais = 7;
  return Array.from({ length: n }, (_, i) => {
    const g = i === 0 ? [0, 0] : [i * pas + biais, i * pas - biais];
    const d = i === n - 1 ? [100, 100] : [(i + 1) * pas + biais - 0.6, (i + 1) * pas - biais - 0.6];
    const gauche = Math.max(0, i * pas - biais);
    const droite = Math.min(100, (i + 1) * pas + biais);
    return {
      forme: `polygon(${g[0]}% 0, ${d[0]}% 0, ${d[1]}% 100%, ${g[1]}% 100%)`,
      cadre: { left: `${gauche}%`, width: `${droite - gauche}%` },
    };
  });
}

function Contenu({ numero, titre, texte, appel }: { numero: string; titre: string; texte: string; appel?: string }) {
  return (
    <>
      <span className={styles.numero}>{numero}</span>
      <div className={styles.contenu}>
        <h3 className={styles.titre}>{titre}</h3>
        <p className={styles.texte}>{texte}</p>
        {appel ? <span className={styles.appel}>{appel}</span> : null}
      </div>
    </>
  );
}

export function Triptyque({ candidats }: Props) {
  const formes = bandes(candidats.length);
  return (
    <section className={styles.triptyque} aria-label="Portes d’entrée">
      <Link href={t.candidats.href} className={styles.carte}>
        <div className={styles.visuel} aria-hidden="true">
          {candidats.map((c, i) => (
            <div key={c.slug} className={styles.bande} style={{ clipPath: formes[i].forme }}>
              <div className={styles.cadrePhoto} style={formes[i].cadre}>
                {c.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- export statique
                  <img src={c.photo} alt="" />
                ) : (
                  <span className={styles.initiales}>{c.initiales}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className={styles.voile} aria-hidden="true" />
        <Contenu {...t.candidats} />
      </Link>

      <Link href={t.faceAFace.href} className={styles.carte}>
        <VisuelFaceAFace candidats={candidats} />
        <div className={styles.voile} aria-hidden="true" />
        <Contenu {...t.faceAFace} />
      </Link>

      <div className={`${styles.carte} ${styles.inactive}`}>
        <div className={styles.visuelThemes} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className={styles.voile} aria-hidden="true" />
        <span className={styles.badge}>
          <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {t.themes.badge}
        </span>
        <Contenu {...t.themes} />
      </div>
    </section>
  );
}
