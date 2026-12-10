/*
  « Son programme en bref » (Fiches, entrée 10) : les mesures que le candidat met lui-même en avant,
  une ligne par thème, sans évaluation. Sous l'en-tête de la fiche, avant « On m'a dit que ».
  Pas indexé par la recherche « On m'a dit que ». Ses sources figurent dans l'onglet Sources.
*/
import { texteFiche } from "@/data/fiche";
import { themes } from "@/data/fiches/referentiels";
import { sources } from "@/data/fiches/sources";
import { dateLongue } from "@/lib/fiche";
import { viserMesure } from "@/lib/mesure-visee";
import { liens } from "@/lib/routes";
import type { Candidat } from "@/lib/types";
import styles from "./fiche.module.css";

const t = texteFiche.enBref;

export function ProgrammeEnBref({ c }: { c: Candidat }) {
  const s = c.synthese;
  if (!s?.points.length) return null;
  const ids = new Set(c.programme.map((m) => m.id));
  return (
    <section className={styles.enBref} aria-labelledby={`en-bref-${c.slug}`}>
      <h2 id={`en-bref-${c.slug}`}>{t.titre}</h2>
      <p className={styles.chapeauSection}>{s.intro}</p>
      <ol className={styles.enBrefListe}>
        {s.points.map((p) => (
          <li key={p.titre}>
            <span className={styles.enBrefTheme}>{themes[p.theme] ?? p.theme}</span>
            <div>
              <p>
                <b>{p.titre}.</b> {p.texte}
              </p>
              <div className={styles.enBrefPied}>
                {p.mesure && ids.has(p.mesure) ? (
                  <a
                    href={liens.fiche(c.slug, "programme")}
                    className={styles.enBrefLien}
                    onClick={() => viserMesure(p.mesure!)}
                  >
                    {t.voirMesure}
                  </a>
                ) : null}
                <span>
                  {p.sources
                    .filter((k) => sources[k])
                    .map((k, i) => (
                      <span key={k}>
                        {i ? " · " : ""}
                        <a href={sources[k].url}>{sources[k].titre}</a>
                      </span>
                    ))}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {s.verifie ? <p className={styles.enBrefVerif}>{t.verifieLe(dateLongue(s.verifie))}</p> : null}
    </section>
  );
}
