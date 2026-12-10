/*
  Face-à-face (claude/decisions-face-a-face.md, entrées 1 à 10 ; prototype version 1796885201-65d5).
  Deux candidats, un thème, quatre critères. Sans score ni vainqueur. Côtés dans l'ordre alphabétique
  du nom ; rouge à gauche, bleu à droite (couleurs réservées aux côtés). Pas de partage, pas d'image,
  pas d'ancre propre à une paire en v1.
*/
import { useState, type CSSProperties, type ReactNode } from "react";
import { Photo } from "@/components/commun/Photo";
import { TetePage } from "@/components/commun/TetePage";
import { textesFaceAFace as T } from "@/data/face-a-face";
import { importFiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { dateCourte } from "@/lib/format";
import {
  basculer,
  candidatsFaceAFace,
  cotes,
  echelle,
  formaterMd,
  haltere,
  lecturesRetenues,
  nomSource,
  pointsPublies,
  texteEvaluation,
  themesDisponibles,
  type CandidatFaceAFace,
} from "@/lib/face-a-face";
import { reprendrePaire } from "@/lib/paire-en-attente";
import type { CasePoint, PointTheme } from "@/lib/types-face-a-face";
import styles from "./FaceAFace.module.css";

const MAJ = dateCourte(importFiches.dateDonnees);

export function FaceAFace() {
  const p = pages.faceAFace;
  const [selection, setSelection] = useState<string[]>(() => {
    const transmise = reprendrePaire().filter((id) => candidatsFaceAFace.some((c) => c.fiche && c.id === id));
    // Décision A6 : aucune paire par défaut. Seule la carte de l'accueil peut en transmettre une.
    return transmise.length === 2 ? transmise : [];
  });
  const [themeId, setThemeId] = useState(themesDisponibles.find((t) => t.disponible)?.id ?? "");
  const theme = themesDisponibles.find((t) => t.id === themeId);
  const paire = cotes(selection);

  return (
    <div className="conteneur">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />

      <Selecteur selection={selection} paire={paire} onBasculer={(id) => setSelection((s) => basculer(s, id))} />

      {!paire ? (
        <p className={styles.attente} role="status">
          {selection.length === 0 ? T.aucunChoix : T.unChoix}
        </p>
      ) : (
        <section className={styles.comparaison} aria-label={`Face-à-face ${paire[0].court} et ${paire[1].court}`}>
          <div className={styles.tete}>
            <Identite c={paire[0]} cote="g" />
            <div className={styles.milieu}>
              <span className={styles.surtitre}>{T.surtitreTheme}</span>
              <label className={styles.choixTheme}>
                <span className="visuellement-cache">{T.libelleTheme}</span>
                <select value={themeId} onChange={(e) => setThemeId(e.target.value)}>
                  {themesDisponibles.map((t) => (
                    <option key={t.id} value={t.id} disabled={!t.disponible}>
                      {t.disponible ? t.libelle : `${t.libelle} · ${T.aVenir}`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Identite c={paire[1]} cote="d" />
          </div>

          {theme && <Bandeau paire={paire} points={theme.points} />}
          {theme?.points.map((pt, i) => <Point key={pt.id} n={i + 1} point={pt} paire={paire} />)}

          <footer className={styles.pied}>
            <p>{T.piedPrincipe}</p>
            <p className={styles.piedDonnees}>{T.piedDonnees(MAJ)}</p>
          </footer>
        </section>
      )}
    </div>
  );
}

/* ── Sélecteur par photos ── */

function Selecteur({
  selection,
  paire,
  onBasculer,
}: {
  selection: string[];
  paire: [CandidatFaceAFace, CandidatFaceAFace] | null;
  onBasculer: (id: string) => void;
}) {
  return (
    <section className={styles.selecteur} aria-labelledby="ff-choix">
      <h2 id="ff-choix" className={styles.choixTitre}>
        {T.choisir}
      </h2>
      <p className={styles.aide}>{T.aideChoix}</p>
      <ul className={styles.photos}>
        {candidatsFaceAFace.map((c) => {
          const choisi = selection.includes(c.id);
          const cote = paire ? (paire[0].id === c.id ? "g" : paire[1].id === c.id ? "d" : null) : null;
          return (
            <li key={c.id}>
              <button
                type="button"
                className={styles.vignette}
                data-choisi={choisi || undefined}
                data-cote={cote ?? undefined}
                disabled={!c.fiche}
                aria-pressed={c.fiche ? choisi : undefined}
                onClick={() => onBasculer(c.id)}
              >
                <span className={styles.rond}>
                  <Photo src={c.photo} alt="" className={styles.photo} repli={<span className={styles.initiales}>{c.initiales}</span>} />
                </span>
                <span className={styles.nomVignette}>{c.court}</span>
                {!c.fiche && <span className={styles.aVenir}>{T.ficheAVenir}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Identite({ c, cote }: { c: CandidatFaceAFace; cote: "g" | "d" }) {
  return (
    <div className={styles.identite} data-cote={cote}>
      <span className={styles.rondTete}>
        <Photo src={c.photo} alt="" className={styles.photo} repli={<span className={styles.initiales}>{c.initiales}</span>} />
      </span>
      <span>
        <span className={styles.nomTete}>{c.court}</span>
        <span className={styles.parti}>{c.parti}</span>
      </span>
    </div>
  );
}

/* ── Bandeau collé en haut ── */

function Bandeau({ paire, points }: { paire: [CandidatFaceAFace, CandidatFaceAFace]; points: PointTheme[] }) {
  return (
    <div className={styles.bandeau}>
      {paire.map((c, i) => (
        <span key={c.id} className={styles.bandeauCote} data-cote={i ? "d" : "g"}>
          <strong>{c.court}</strong> · {T.publies(pointsPublies(points, c.id), points.length)}
        </span>
      ))}
      <span className={styles.bandeauMilieu}>
        <strong>{T.sansScore}</strong>
        <span>{T.donneesAu(MAJ)}</span>
      </span>
    </div>
  );
}

/* ── Un point de rupture : les 4 critères ── */

function Point({ n, point, paire }: { n: number; point: PointTheme; paire: [CandidatFaceAFace, CandidatFaceAFace] }) {
  const [g, d] = paire.map((c) => point.cases[c.id]);
  const { max, vide, unite, unitesDifferentes } = echelle([g, d]);
  const presse = [lecturesRetenues(g), lecturesRetenues(d)];
  const avecPresse = presse.some((l) => l.length > 0);
  const avecEconomie = [g, d].some((c) => c?.eco != null);

  return (
    <article className={styles.point} aria-labelledby={`ff-${point.id}`}>
      <p className={styles.numero}>{T.pointDeRupture(n, point.provisoire)}</p>
      <h3 id={`ff-${point.id}`} className={styles.titrePoint}>
        {point.titre}
      </h3>
      {point.precision && <p className={styles.precision}>{point.precision}</p>}

      <Ligne libelle={T.lignes.proposition} g={g} d={d}>
        {(c) => (
          <>
            <p className={styles.prop}>{c.titre}</p>
            <p>{c.resume}</p>
            <p className={styles.source}>
              {T.nombreSources(c.nombreSources)} ·{" "}
              <a href={c.lien} className={styles.lienFiche}>
                {T.voirMesure}
              </a>
            </p>
          </>
        )}
      </Ligne>

      <Ligne
        libelle={T.lignes.cout(unite)}
        g={g}
        d={d}
        apres={
          <div className={styles.echelle}>
            {unitesDifferentes ? (
              <p className={styles.noteEchelle}>{T.unitesDifferentes}</p>
            ) : vide ? (
              <p className={styles.noteEchelle}>{T.aucunCout}</p>
            ) : (
              <>
                <div className={styles.axe}>
                  <span>0</span>
                  <span>
                    {formaterMd(max)} {unite}
                  </span>
                </div>
                {[g, d].map((c, i) => (
                  <Haltere key={i} c={c} max={max} cote={i ? "d" : "g"} />
                ))}
                <p className={styles.noteEchelle}>{T.legendeEchelle}</p>
              </>
            )}
            {avecEconomie && <p className={styles.noteEchelle}>{T.ecoHorsEchelle}</p>}
          </div>
        }
      >
        {(c) => <Cout c={c} />}
      </Ligne>

      <Ligne libelle={T.lignes.juridique} g={g} d={d}>
        {(c) => <p className={styles.discret}>{c.jur}</p>}
      </Ligne>

      <Ligne libelle={T.lignes.ditFait} g={g} d={d}>
        {(c) =>
          c.ecart ? (
            <>
              <span className={styles.ecart}>{T.ecart}</span>
              <p>{c.ecart.texte}</p>
              <p className={styles.source}>{c.ecart.sources.map(nomSource).join(" ; ")}</p>
            </>
          ) : (
            <>
              <p className={styles.aucunEcart}>{T.aucunEcart}</p>
              {c.actes.vide ? (
                <>
                  {c.actes.libelle && <p className={styles.etiquette}>{c.actes.libelle}</p>}
                  <p className={styles.actes}>{c.actes.vide}</p>
                </>
              ) : (
                <>
                  {c.actes.libelle && <p className={styles.etiquette}>{c.actes.libelle}</p>}
                  <ul className={styles.listeActes}>
                    {c.actes.lignes.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                  <p className={styles.source}>{c.actes.sources.map(nomSource).join(" ; ")}</p>
                </>
              )}
              <p className={styles.source}>
                <a href={c.actes.lien} className={styles.lienFiche}>
                  {T.ongletVotes}
                </a>
              </p>
            </>
          )
        }
      </Ligne>

      {/* Codé, masqué tant qu'aucune lecture n'est retenue (entrée 9). */}
      {avecPresse && (
        <details className={styles.presse}>
          <summary>{T.presse}</summary>
          <div className={styles.ligne}>
            <p className={styles.libelle}>{T.presseAide}</p>
            {presse.map((liste, i) => (
              <div key={i} className={styles.case} data-cote={i ? "d" : "g"}>
                {liste.length ? (
                  <ul className={styles.lectures}>
                    {liste.map((l) => (
                      <li key={l.lien}>
                        <a href={l.lien} target="_blank" rel="noopener noreferrer">
                          {l.media}
                        </a>{" "}
                        <span className={styles.source}>
                          {l.date} · {T.presseBord(l.bord)}
                        </span>
                        <p>{l.resume}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.discret}>{T.presseVide}</p>
                )}
              </div>
            ))}
          </div>
        </details>
      )}
    </article>
  );
}

/** Une ligne de critère : libellé au centre, une case par côté ; une case vide est datée. */
function Ligne({
  libelle,
  g,
  d,
  children,
  apres,
}: {
  libelle: string;
  g?: CasePoint;
  d?: CasePoint;
  children: (c: CasePoint) => ReactNode;
  apres?: ReactNode;
}) {
  const verifie = g?.verifie ?? d?.verifie ?? "";
  return (
    <div className={styles.ligne}>
      <p className={styles.libelle}>{libelle}</p>
      {[g, d].map((c, i) => (
        <div key={i} className={styles.case} data-cote={i ? "d" : "g"}>
          {c ? children(c) : <p className={styles.vide}>{T.pasDePosition(verifie)}</p>}
        </div>
      ))}
      {apres && <div className={styles.apres}>{apres}</div>}
    </div>
  );
}

function Cout({ c }: { c: CasePoint }) {
  const anciens = c.autresProgrammes.length ? <p className={styles.source}>{T.autresProgrammes(c.autresProgrammes.join(", "))}</p> : null;
  if (c.ann == null && c.eco == null)
    return (
      <>
        <p className={styles.vide}>{T.nonChiffre(c.verifie)}</p>
        {anciens}
      </>
    );
  const ev = texteEvaluation(c, { pas: T.pasEvaluation, une: T.uneEvaluation, concordantes: T.concordantes });
  return (
    <>
      {c.ann != null && (
        <>
          <p>
            <span className={styles.etiquette}>{T.annonce}</span>{" "}
            <strong>
              {formaterMd(c.ann.valeur)} {c.ann.unite}
            </strong>
          </p>
          <p className={styles.source}>
            {c.ann.note} · {c.ann.sources.map(nomSource).join(" ; ")}
          </p>
          <p>
            <span className={styles.etiquette}>{T.evalue}</span> {ev.texte}
          </p>
          {ev.detail && <p className={styles.source}>{ev.detail}</p>}
        </>
      )}
      {c.eco != null && (
        <>
          <p>
            <span className={styles.etiquette}>{T.economie}</span>{" "}
            <strong>
              {formaterMd(c.eco.valeur)} {c.eco.unite}
            </strong>
          </p>
          <p className={styles.source}>
            {c.eco.note} · {c.eco.sources.map(nomSource).join(" ; ")}
          </p>
        </>
      )}
      {anciens}
    </>
  );
}

function Haltere({ c, max, cote }: { c?: CasePoint; max: number; cote: "g" | "d" }) {
  const h = haltere(c, max);
  return (
    <div className={styles.piste} data-cote={cote} aria-hidden="true">
      {h && (
        <>
          <span className={styles.trait} style={{ left: `${h.trait[0]}%`, width: `${h.trait[1] - h.trait[0]}%` } as CSSProperties} />
          {h.fourchette && (
            <span
              className={styles.fourchette}
              style={{ left: `${h.fourchette[0]}%`, width: `${h.fourchette[1] - h.fourchette[0]}%` } as CSSProperties}
            />
          )}
          {h.point != null && <span className={styles.pointEval} style={{ left: `${h.point}%` }} />}
          <span className={styles.annonce} style={{ left: `${h.annonce}%` }} />
        </>
      )}
    </div>
  );
}
