import { useState } from "react";
import { texteFiche } from "@/data/fiche";
import { sources } from "@/data/fiches/sources";
import { repartitionVerdicts, sourcesDeLaFiche } from "@/lib/fiche";
import { APPORTS_RELATION, CERCLES, ORDRE_GRAVITE, SENS_VOTE, TYPES_INFLUENCE, tonVerdict } from "@/lib/libelles";
import type { Candidat, GraviteVigilance, Relation } from "@/lib/types";
import { Photo } from "@/components/commun/Photo";
import { initiales } from "@/lib/format";
import { Avertissement, BadgePreuve, CarteMesure, CarteSimple, ListeSources, SectionVide } from "./elements";
import styles from "./fiche.module.css";

type Props = { c: Candidat };

/* ── Programme ── */
export function SectionProgramme({ c }: Props) {
  if (!c.programme.length) return <SectionVide />;
  return (
    <div className={styles.cartes}>
      {c.programme.map((m) => (
        <CarteMesure key={m.titre} m={m} />
      ))}
    </div>
  );
}

/* ── Justice : une frise par affaire, regroupées par personne ── */
export function SectionAffaires({ c }: Props) {
  const nomDe = (cle: string) => c.personnes.find((p) => p.cle === cle)?.nom ?? cle;
  return (
    <>
      {c.personnesJustice.map((cle) => {
        const affaires = c.justice.filter((a) => a.personne === cle);
        if (!affaires.length) return null;
        return (
          <div key={cle}>
            <h3 className={styles.personne}>{nomDe(cle)}</h3>
            {affaires.map((a) => (
              <div key={a.titre} className={styles.affaire}>
                <h4 className={styles.affaireTitre}>
                  {a.titre} <BadgePreuve niveau={a.niveau} />
                </h4>
                <p className={styles.statut}>{a.statut}</p>
                <ol className={styles.frise}>
                  {a.etapes.map((e, i) => (
                    <li key={i}>
                      <time>{e.date}</time>
                      <p>{e.texte}</p>
                    </li>
                  ))}
                </ol>
                <ListeSources cles={a.sources} />
              </div>
            ))}
          </div>
        );
      })}
      {c.noteJustice.texte ? <p className={styles.note}>{c.noteJustice.texte}</p> : null}
      <ListeSources cles={c.noteJustice.sources} />
    </>
  );
}

/* ── Alliances ── */
export function SectionAlliances({ c }: Props) {
  if (!c.alliances.length) return <SectionVide />;
  return (
    <div className={styles.cartes}>
      {c.alliances.map((a) => (
        <CarteSimple key={a.titre} c={a} />
      ))}
    </div>
  );
}

/* ── Équipe et relations : trois cercles, deux couches par relation ── */
const pireGravite = (r: Relation): GraviteVigilance | undefined =>
  ORDRE_GRAVITE.find((g) => r.vigilance.some((v) => v.gravite === g));

function CarteRelation({ r }: { r: Relation }) {
  const t = texteFiche.equipe;
  return (
    <article className={styles.relation} data-gravite={pireGravite(r)}>
      <header>
        <div>
          <h4>{r.nom}</h4>
          <p className={styles.sousTitre}>{r.role}</p>
        </div>
        <span className={styles.etiquetteApport}>{APPORTS_RELATION[r.apport]}</span>
      </header>
      <div>
        <b className={styles.etiquette}>{t.lien}</b>
        <p>{r.lien}</p>
        {r.expert ? (
          <div className={styles.pointDeVue}>
            <b>
              {t.expert} · {r.expert.auteur}
            </b>
            <p>{r.expert.texte}</p>
          </div>
        ) : null}
      </div>
      <div>
        <b className={styles.etiquette}>{t.vigilance}</b>
        <ul className={styles.vigilance}>
          {r.vigilance.map((v, i) => (
            <li key={i}>
              <span className={styles.gravite} data-gravite={v.gravite}>
                {v.libelle}
              </span>
              {v.date ? <time>{v.date}</time> : null}
              <p>{v.texte}</p>
            </li>
          ))}
        </ul>
        {r.reponse ? (
          <p className={styles.encart}>
            <b>{t.reponse}</b> {r.reponse}
          </p>
        ) : null}
      </div>
      <ListeSources cles={r.sources} />
    </article>
  );
}

/* Géométrie des cercles (journal Fiches n° 2) : rayons en part du diamètre, décalage angulaire par cercle. */
const RAYONS: Record<1 | 2 | 3, number> = { 1: 0.36, 2: 0.62, 3: 0.86 };
const DECALAGES: Record<1 | 2 | 3, number> = { 1: 0, 2: 60, 3: 120 };

const resumeVigilance = (r: Relation) => {
  const cond = r.vigilance.filter((v) => v.gravite === "condamnation").length;
  const proc = r.vigilance.filter((v) => v.gravite === "procedure").length;
  return (
    [cond ? `${cond} condamnation${cond > 1 ? "s" : ""}` : "", proc ? `${proc} procédure${proc > 1 ? "s" : ""} en cours` : ""]
      .filter(Boolean)
      .join(" · ") || "Aucune procédure"
  );
};

export function SectionEquipe({ c }: Props) {
  const [choix, setChoix] = useState(0);
  const actif = c.equipe[choix] ?? c.equipe[0];
  const t = texteFiche.equipe;
  if (!c.equipe.length) return <SectionVide />;

  return (
    <>
      <div className={styles.orbite}>
        <div>
          <div className={styles.cercles} role="group" aria-label={t.schema}>
            {([3, 2, 1] as const).map((cercle) => (
              <div key={cercle} className={styles.anneau} style={{ width: `${RAYONS[cercle] * 100}%` }} aria-hidden="true">
                <span>{CERCLES[cercle].court}</span>
              </div>
            ))}
            <div className={styles.centre} aria-hidden="true">
              <div className={styles.centrePhotos}>
                {c.photos.map((p) => (
                  <Photo key={p.fichier} src={p.fichier} alt="" repli={<span>{initiales(p.alt)}</span>} />
                ))}
              </div>
              <b>{c.nomCourt}</b>
            </div>
            {([1, 2, 3] as const).flatMap((cercle) => {
              const groupe = c.equipe.filter((r) => r.cercle === cercle);
              return groupe.map((r, i) => {
                const angle = ((-90 + DECALAGES[cercle] + (i * 360) / groupe.length) * Math.PI) / 180;
                const index = c.equipe.indexOf(r);
                return (
                  <button
                    key={r.nom}
                    type="button"
                    className={styles.noeud}
                    data-haut={Math.sin(angle) < -0.2 ? "" : undefined}
                    aria-pressed={actif === r}
                    aria-label={`${r.nom}, ${CERCLES[cercle].court.toLowerCase()} : ${resumeVigilance(r)}`}
                    onClick={() => setChoix(index)}
                    style={{
                      left: `${(50 + RAYONS[cercle] * 50 * Math.cos(angle)).toFixed(2)}%`,
                      top: `${(50 + RAYONS[cercle] * 50 * Math.sin(angle)).toFixed(2)}%`,
                    }}
                  >
                    <i data-gravite={pireGravite(r) ?? "sans-suite"}>{initiales(r.nom)}</i>
                    <span>
                      {r.nom}
                      <small>{resumeVigilance(r)}</small>
                    </span>
                  </button>
                );
              });
            })}
          </div>
          <p className={styles.cleCercles}>
            {t.contour}{" "}
            {ORDRE_GRAVITE.map((g) => (
              <span key={g} className={styles.gravite} data-gravite={g}>
                {t.gravites[g]}
              </span>
            ))}
          </p>
        </div>
        <div aria-live="polite">
          {actif ? (
            <>
              <p className={styles.cercleActif}>
                {t.cercle} {actif.cercle} · {CERCLES[actif.cercle].titre}
              </p>
              <CarteRelation r={actif} />
            </>
          ) : null}
        </div>
      </div>
      <Avertissement>{t.avertissement}</Avertissement>
    </>
  );
}

/* ── Nébuleuse d'influences ──
   Les liens au niveau « Accusation » sont masqués par défaut (claude/decisions-vue-macro.md,
   « Le Spectre (carte des liens) »), et l'utilisateur peut les afficher. */
export function SectionNebuleuse({ c }: Props) {
  const t = texteFiche.influences;
  const [accusations, setAccusations] = useState(false);
  const [choix, setChoix] = useState<string | null>(null);
  const visible = (niveau: string) => accusations || niveau !== "accusation";
  const tous = c.influences.flatMap((g) => g.liens.map((l) => ({ ...l, groupe: g.titre })));
  const nbAccusations = tous.filter((l) => l.niveau === "accusation").length;
  const visibles = tous.filter((l) => visible(l.niveau));
  const actif = visibles.find((l) => l.nom === choix) ?? visibles[0];

  return (
    <>
      <div className={styles.nebuleuse}>
        <div className={styles.noyau}>
          <div>
            <b>{c.nomAffiche}</b>
            <small>{c.partiCourt}</small>
          </div>
        </div>
        {c.influences.map((g) => (
          <div key={g.zone} className={styles.nuage} style={{ gridArea: g.zone }}>
            <h3>{g.titre}</h3>
            <div className={styles.pastilles}>
              {g.liens
                .filter((l) => visible(l.niveau))
                .map((l) => (
                  <button
                    key={l.nom}
                    type="button"
                    className={styles.pastille}
                    data-type={l.type}
                    data-poids={l.poids}
                    aria-pressed={actif?.nom === l.nom}
                    onClick={() => setChoix(l.nom)}
                  >
                    <i data-niveau={l.niveau} aria-hidden="true" />
                    {l.nom}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className={styles.legendeNebuleuse}>
        {(Object.keys(TYPES_INFLUENCE) as (keyof typeof TYPES_INFLUENCE)[]).map((ty) => (
          <span key={ty}>
            <u data-type={ty} aria-hidden="true" /> {TYPES_INFLUENCE[ty].toLowerCase()}
          </span>
        ))}
        <span>{t.legende}</span>
      </div>
      {nbAccusations > 0 && (
        <p className={styles.bascule}>
          {!accusations && <span>{t.accusationsMasquees} </span>}
          <button type="button" onClick={() => setAccusations((a) => !a)} aria-pressed={accusations}>
            {accusations ? t.masquerAccusations : t.afficherAccusations(nbAccusations)}
          </button>
        </p>
      )}
      {actif ? (
        <div className={styles.detailInfluence} aria-live="polite">
          <h3>
            {actif.nom} <BadgePreuve niveau={actif.niveau} />
          </h3>
          <p className={styles.sousTitre}>
            {TYPES_INFLUENCE[actif.type]} · {actif.groupe}
          </p>
          <p>{actif.texte}</p>
          <ListeSources cles={actif.sources} />
        </div>
      ) : null}
    </>
  );
}

/* ── Votes ── */
export function SectionVotes({ c }: Props) {
  const t = texteFiche.votes;
  if (!c.votes.length && !c.votesDetailles.length) return <SectionVide />;
  return (
    <>
      {c.votes.length > 0 && (
        <table className={styles.tableau}>
          <thead>
            <tr>
              <th>{t.colonneTexte}</th>
              <th>{c.libelles.colonneVote}</th>
              <th>{t.colonneLecture}</th>
            </tr>
          </thead>
          <tbody>
            {c.votes.map((v) => (
              <tr key={v.texte}>
                <td data-l={t.colonneTexte} className={styles.celluleTitre}>
                  {v.texte}
                  <small>{v.date}</small>
                </td>
                <td data-l={c.libelles.colonneVote}>
                  <span className={styles.sens} data-sens={v.sens} title={SENS_VOTE[v.sens]}>
                    {v.libelle}
                  </span>
                  {v.detail ? <small>{v.detail}</small> : null}
                </td>
                <td data-l={t.colonneLecture}>
                  {v.lecture}
                  {/* Prévu par les Fiches (entrée 8) : seulement si le vote contredit directement une mesure. */}
                  {v.ecart ? (
                    <p className={styles.ecartVote}>
                      <b>{t.ecart}</b> {v.ecart.texte}
                    </p>
                  ) : null}
                  <ListeSources cles={v.sources} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {c.votesDetailles.length > 0 && (
        <div className={styles.cartes}>
          {c.votesDetailles.map((v) => (
            <CarteSimple key={v.titre} c={v} />
          ))}
        </div>
      )}
    </>
  );
}

/* ── Déclarations vérifiées ── */
export function SectionDeclarations({ c }: Props) {
  const t = texteFiche.declarations;
  const [qui, setQui] = useState<string>("tous");
  if (!c.declarations.length) return <SectionVide />;
  const auteurs = c.personnes.filter((p) => c.declarations.some((d) => d.personne === p.cle));
  const liste = c.declarations.filter((d) => qui === "tous" || d.personne === qui);
  const n = repartitionVerdicts(liste.map((d) => d.verdict));
  const nomDe = (cle: string) => c.personnes.find((p) => p.cle === cle)?.nom ?? cle;

  return (
    <>
      {auteurs.length > 1 && (
        <div className={styles.filtres} role="group" aria-label={t.filtrer}>
          <button type="button" aria-pressed={qui === "tous"} onClick={() => setQui("tous")}>
            {t.tous}
          </button>
          {auteurs.map((p) => (
            <button key={p.cle} type="button" aria-pressed={qui === p.cle} onClick={() => setQui(p.cle)}>
              {p.nomCourt ?? p.nom}
            </button>
          ))}
        </div>
      )}
      <div className={styles.repartition} aria-hidden="true">
        <span data-ton="vrai" style={{ flex: n.vrai }} />
        <span data-ton="mitige" style={{ flex: n.mitige }} />
        <span data-ton="faux" style={{ flex: n.faux }} />
      </div>
      <p className={styles.note}>{t.synthese(liste.length, n.vrai, n.mitige, n.faux)}</p>
      <ul className={styles.declarations}>
        {liste.map((d) => (
          <li key={d.citation}>
            <div className={styles.verdict} data-ton={tonVerdict(d.verdict)}>
              {d.verdict}
              <small>{d.date}</small>
            </div>
            <div>
              <q>{d.citation}</q>
              <p className={styles.meta}>
                {nomDe(d.personne)} · <a href={d.url}>{d.verificateur}</a>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Avertissement>{t.avertissement}</Avertissement>
    </>
  );
}

/* ── Fact-checks ── */
export function SectionFactchecks({ c }: Props) {
  return (
    <>
      {c.factchecks.length ? (
        <div className={styles.factchecks}>
          {c.factchecks.map((f) => (
            <article key={f.affirmation}>
              <div className={styles.verdict} data-ton="faux">
                {f.verdict}
                <small>{f.date}</small>
              </div>
              <div>
                <q>{f.affirmation}</q>
                <p>{f.explication}</p>
                <ListeSources cles={f.sources} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <SectionVide />
      )}
      <Avertissement>{texteFiche.factchecks.avertissement}</Avertissement>
    </>
  );
}

/* ── Riposte ── */
export function SectionRiposte({ c }: Props) {
  if (!c.riposte.length) return <SectionVide />;
  const t = texteFiche.riposte;
  return (
    <table className={styles.tableau}>
      <thead>
        <tr>
          <th>{c.libelles.colonneRiposte}</th>
          <th>{t.colonneReponse}</th>
        </tr>
      </thead>
      <tbody>
        {c.riposte.map((r) => (
          <tr key={r.argument}>
            <td data-l={c.libelles.colonneRiposte} className={styles.celluleTitre}>
              {r.argument}
            </td>
            <td data-l={t.colonneReponse}>{r.reponse}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── Sources ── */
export function SectionSources({ c }: Props) {
  const t = texteFiche.aVerifier;
  return (
    <>
      <div className={styles.listeSources}>
        {sourcesDeLaFiche(c).map((k) => (
          <a key={k} href={sources[k].url}>
            {sources[k].titre}
            <small>{sources[k].nature}</small>
          </a>
        ))}
      </div>
      <div className={styles.aVerifier}>
        <b>{t.titre}</b>
        <ul>
          {t.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
