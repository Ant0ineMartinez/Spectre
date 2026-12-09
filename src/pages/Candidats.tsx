import { Photo } from "@/components/commun/Photo";
import { TetePage } from "@/components/commun/TetePage";
import { texteFiche } from "@/data/fiche";
import { fiches, fichesAVenir, importFiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { dateLongue } from "@/lib/fiche";
import { initiales } from "@/lib/format";
import { liens } from "@/lib/routes";
import styles from "./Candidats.module.css";

/** « 1 mesure contestée », « 9 mesures contestées ». */
const accorder = (n: number, singulier: string, pluriel: string) => `${n} ${n > 1 ? pluriel : singulier}`;

export function Candidats() {
  const p = pages.candidats;
  return (
    <div className="conteneur">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />
      <p className={styles.maj}>
        {texteFiche.donneesArretees} {dateLongue(importFiches.dateDonnees)}
      </p>

      <ul className={styles.grille}>
        {fiches.map((f) => (
          <li key={f.slug}>
            <a href={liens.fiche(f.slug)} className={styles.carte}>
              <div className={styles.photos}>
                {f.photos.map((ph) => (
                  <Photo key={ph.fichier} src={ph.fichier} alt="" repli={<span>{initiales(ph.alt)}</span>} />
                ))}
              </div>
              <h2 className={styles.nom}>{f.nomAffiche}</h2>
              <p className={styles.parti}>{f.partiCourt}</p>
              <p className={styles.titre}>{f.titre}</p>
              <p className={styles.decomptes}>
                {accorder(f.programme.length, "mesure contestée", "mesures contestées")} ·{" "}
                {accorder(f.justice.length, "affaire", "affaires")} ·{" "}
                {accorder(f.declarations.length, "déclaration vérifiée", "déclarations vérifiées")}
              </p>
              <span className={styles.appel}>{texteFiche.liste.voirFiche}</span>
            </a>
          </li>
        ))}
        {fichesAVenir.map((a) => (
          <li key={a.candidat}>
            <div className={`${styles.carte} ${styles.aVenir}`}>
              <div className={styles.photos}>
                <span>{initiales(a.candidat)}</span>
              </div>
              <h2 className={styles.nom}>{a.candidat}</h2>
              <p className={styles.parti}>{a.partiCourt}</p>
              <span className={styles.badge}>{texteFiche.liste.aVenir}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
