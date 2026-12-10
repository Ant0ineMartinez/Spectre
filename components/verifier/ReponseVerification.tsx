import { textesVerifier as t } from "@/data/verifier/textes";
import { toutesSources } from "@/data/verifier/sources";
import { NIVEAUX_REPONSE, ORIGINES_REPONSE, VERDICTS_SITE } from "@/lib/libelles";
import { liens } from "@/lib/routes";
import { lienSignalement } from "@/lib/signalement";
import { site } from "@/data/site";
import { dateLongue } from "@/lib/fiche";
import { aUneFiche, etiquetteResultat, nomDuCandidat, questionParId, verdictAttribue } from "@/lib/verifier";
import type { Reponse, Resultat } from "@/lib/types-verifier";
import styles from "./ReponseVerification.module.css";

type Props = {
  reponse: Reponse;
  /** Accueil : réponse courte (statut, verdict, résultats). Page Vérifier : réponse complète. */
  complete?: boolean;
  /** Choisir une question proposée en « Vous cherchez peut-être ». */
  choisir?: (phrase: string) => void;
};

const nomCandidat = nomDuCandidat;

function ElementTrouve({ r }: { r: Resultat }) {
  const e = etiquetteResultat(r);
  return (
    <li className={styles.resultat}>
      <div className={styles.entete}>
        <span className={styles.genre}>{r.genre}</span>
        {e.libelle ? (
          <span className={styles.niveau} data-ton={e.ton}>
            {e.libelle}
          </span>
        ) : null}
        {r.verdictSource ? <span className={styles.pastille}>{verdictAttribue(r.verdictSource)}</span> : null}
      </div>
      <span className={styles.candidat}>{r.candidat.nom}</span>
      <b className={styles.titre}>{r.titre}</b>
      <p className={styles.texte}>{r.texte}</p>
      <div className={styles.pied}>
        <a href={r.lien} className={styles.lien}>
          {t.lienFiche}
        </a>
        <span className={styles.sources}>
          {t.nombreSources(r.sources.length)}
          {r.sources.length ? " : " : ""}
          {r.sources.map((s, i) => (
            <span key={s.url + i}>
              {i > 0 ? ", " : ""}
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.nom}
              </a>
            </span>
          ))}
        </span>
      </div>
    </li>
  );
}

export function ReponseVerification({ reponse, complete = false, choisir }: Props) {
  if (reponse.fiche) {
    return (
      <div className={styles.reponse}>
        <p className={styles.statut}>
          {t.fiche(nomCandidat(reponse.fiche))}{" "}
          <a href={liens.fiche(reponse.fiche)} className={styles.lien}>
            {t.ouvrirFiche}
          </a>
        </p>
      </div>
    );
  }

  // Nom seul d'un candidat sans fiche (Attal, Retailleau) : rien à ouvrir.
  if (reponse.sansFiche)
    return (
      <div className={styles.reponse}>
        <p className={styles.statut}>{t.sansFiche(nomCandidat(reponse.sansFiche))}</p>
      </div>
    );

  const q = reponse.question ? questionParId(reponse.question) : undefined;
  const autres = (reponse.autresQuestions ?? []).map(questionParId).filter((x) => !!x);

  return (
    <div className={styles.reponse}>
      {/* Statut en tête, avant tout résultat (entrée 3). */}
      {reponse.statut === "verifiee" && q && reponse.verdict ? (
        <div className={styles.verifiee}>
          <div className={styles.verdictLigne}>
            <span className={styles.verdict} data-verdict={reponse.verdict}>
              {VERDICTS_SITE[reponse.verdict]}
            </span>
            <span className={styles.niveauReponse}>{reponse.niveau ? NIVEAUX_REPONSE[reponse.niveau] : ""}</span>
            {reponse.date ? <span className={styles.date}>{t.verifiee.miseAJour(dateLongue(reponse.date))}</span> : null}
          </div>
          <p className={styles.reformulation}>{reponse.reformulation}</p>
          {reponse.note ? <p className={styles.note}>{reponse.note}</p> : null}
          {reponse.origine ? <span className={styles.origine}>{ORIGINES_REPONSE[reponse.origine]}</span> : null}

          {complete ? (
            <>
              <ol className={styles.phrases}>
                {q.reponse.map((p, i) => (
                  <li key={i}>
                    {p.texte}{" "}
                    {p.sources.map((n) => (
                      <a key={n} href={`#source-${q.id}-${n}`} className={styles.renvoi}>
                        [{n}]
                      </a>
                    ))}
                  </li>
                ))}
              </ol>
              {q.verdictsSources?.length ? (
                <div className={styles.origines}>
                  <span>{t.verifiee.verdictsOrigine} :</span>
                  {q.verdictsSources.map((v) => (
                    <a key={v.par + v.libelle} href={v.url} target="_blank" rel="noopener noreferrer" className={styles.pastille}>
                      {verdictAttribue(v)}
                    </a>
                  ))}
                </div>
              ) : null}
              <h3 className={styles.sousTitre}>
                {t.verifiee.sources} · {t.nombreSources(q.sources.length)}
              </h3>
              <ol className={styles.listeSources}>
                {q.sources.map((cle, i) => {
                  const s = toutesSources[cle];
                  return (
                    <li key={cle} id={`source-${q.id}-${i + 1}`}>
                      {s ? (
                        <>
                          <a href={s.url} target="_blank" rel="noopener noreferrer">
                            {s.titre}
                          </a>{" "}
                          <span className={styles.nature}>· {s.nature}</span>
                        </>
                      ) : (
                        cle
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          ) : null}
        </div>
      ) : reponse.statut === "elements" ? (
        <p className={styles.statut}>{t.statuts.elements}</p>
      ) : (
        <p className={styles.statut}>
          {reponse.candidats.length ? t.statuts.rienCandidat(reponse.candidats.map(nomCandidat).join(" et ")) : t.statuts.rien}{" "}
          {reponse.candidats.length === 1 && aUneFiche(reponse.candidats[0]) ? (
            <a href={liens.fiche(reponse.candidats[0])} className={styles.lien}>
              {t.statuts.voirSaFiche}
            </a>
          ) : null}
          <span className={styles.absence}>{t.statuts.absence}</span>
        </p>
      )}

      {autres.length ? (
        <div className={styles.autres}>
          <span>{reponse.statut === "verifiee" ? t.verifiee.vousCherchez : t.verifiee.plusieurs}</span>
          {autres.map((a) => (
            <button key={a.id} type="button" className={styles.autre} onClick={() => choisir?.(a.formulations[0])}>
              {a.reformulation}
            </button>
          ))}
        </div>
      ) : null}

      {/* Pas de « sujet voisin » en statut « rien » : jamais de remplissage. */}
      {reponse.resultats.length ? (
        <>
          {reponse.statut === "verifiee" ? <h3 className={styles.sousTitre}>{t.verifiee.dansLesFiches}</h3> : null}
          <ul className={styles.resultats}>
            {reponse.resultats.map((r) => (
              <ElementTrouve key={`${r.lien}-${r.titre}`} r={r} />
            ))}
          </ul>
        </>
      ) : null}

      {lienSignalement(reponse.phrase) ? (
        <a href={lienSignalement(reponse.phrase)!} target="_blank" rel="noopener noreferrer" className={styles.signaler}>
          {site.signalement.libelle}
        </a>
      ) : null}
    </div>
  );
}
