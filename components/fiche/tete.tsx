import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Photo } from "@/components/commun/Photo";
import { texteFiche } from "@/data/fiche";
import { importFiches } from "@/data/fiches";
import { dateLongue, type Tuile } from "@/lib/fiche";
import { initiales } from "@/lib/format";
import { liens } from "@/lib/routes";
import type { Candidat, CleSection } from "@/lib/types";
import { etiquetteResultat, verdictAttribue, verifierDansFiche } from "@/lib/verifier";
import type { Resultat } from "@/lib/types-verifier";
import styles from "./fiche.module.css";

/** Tête de fiche : photos, parti, ticket, titre et chapeau. */
export function EnTeteFiche({ c }: { c: Candidat }) {
  return (
    <div className={styles.tete}>
      <p className={styles.maj}>
        {texteFiche.donneesArretees} {dateLongue(importFiches.dateDonnees)}
      </p>
      <div className={styles.identite}>
        <div className={styles.photos}>
          {c.photos.map((p) => (
            <Photo key={p.fichier} src={p.fichier} alt={p.alt} repli={<span>{initiales(p.alt)}</span>} />
          ))}
        </div>
        <p className={styles.qui}>
          {c.parti}
          <small>
            {c.candidat}
            {c.qualite ? ` ${c.qualite}` : ""} · {c.premierMinistre}
          </small>
        </p>
      </div>
      <h1 className={styles.titre}>{c.titre}</h1>
      <p className={styles.chapeau}>{c.chapeau}</p>
    </div>
  );
}

/** Tuiles de décomptes ; un clic ouvre l'onglet correspondant. */
export function TableauDeBord({
  tuiles,
  actif,
  ouvrir,
  compact = false,
}: {
  tuiles: Tuile[];
  actif: CleSection;
  ouvrir: (s: CleSection) => void;
  compact?: boolean;
}) {
  return (
    <div className={compact ? styles.tuilesCompactes : styles.tuiles}>
      {tuiles.map((t) => (
        <button
          key={t.section}
          type="button"
          className={styles.tuile}
          aria-current={t.section === actif ? "true" : undefined}
          onClick={() => ouvrir(t.section)}
        >
          <span className={styles.tuileTitre}>{t.titre}</span>
          <b>{t.nombre}</b>
          <span className={styles.tuileUnite}>{t.unite}</span>
          {t.repartition ? (
            <span className={styles.miniRepartition} aria-hidden="true">
              <i data-ton="vrai" style={{ flex: t.repartition.vrai }} />
              <i data-ton="mitige" style={{ flex: t.repartition.mitige }} />
              <i data-ton="faux" style={{ flex: t.repartition.faux }} />
            </span>
          ) : null}
          <small>{t.detail}</small>
        </button>
      ))}
    </div>
  );
}

const DELAI_FRAPPE = 250;

/** « On m'a dit que » limité à la fiche, avec renvoi vers la fiche d'un autre candidat cité. */
export function RechercheFiche({ c, ouvrir }: { c: Candidat; ouvrir: (s: CleSection) => void }) {
  const t = texteFiche.recherche;
  const [saisie, setSaisie] = useState("");
  const [etat, setEtat] = useState<ReturnType<typeof verifierDansFiche> | null>(null);
  const [erreur, setErreur] = useState("");
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  const idTitre = useId();

  useEffect(() => {
    setSaisie("");
    setEtat(null);
    setErreur("");
  }, [c.slug]);
  useEffect(() => () => clearTimeout(minuterie.current), []);

  const lancer = (phrase: string) => {
    const r = verifierDansFiche(phrase, c.slug);
    setEtat(r);
    return r;
  };

  const surEnvoi = (e: FormEvent) => {
    e.preventDefault();
    clearTimeout(minuterie.current);
    if (!saisie.trim()) {
      setErreur(t.erreurVide);
      return;
    }
    lancer(saisie);
  };

  const section = (r: Resultat) => r.lien.split("--")[1] as CleSection;

  return (
    <section className={styles.recherche} aria-labelledby={idTitre}>
      <h2 id={idTitre}>{t.titre}</h2>
      <p className={styles.chapeauSection}>{t.intro}</p>
      <form role="search" onSubmit={surEnvoi} noValidate>
        <label className={styles.champ}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className="visuellement-cache">{t.libelleChamp}</span>
          <input
            type="search"
            value={saisie}
            placeholder={c.recherche.exempleSaisie}
            autoComplete="off"
            onChange={(e) => {
              const v = e.target.value;
              setSaisie(v);
              setErreur("");
              clearTimeout(minuterie.current);
              minuterie.current = setTimeout(() => (v.trim().length >= 3 ? lancer(v) : setEtat(null)), DELAI_FRAPPE);
            }}
          />
        </label>
        <button type="submit" className={styles.boutonVerifier}>
          {t.bouton}
        </button>
      </form>
      {erreur ? (
        <p role="alert" className={styles.erreur}>
          {erreur}
        </p>
      ) : null}
      <div className={styles.exemples}>
        <span>{t.exemples}</span>
        {c.recherche.exemples.map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => {
              setSaisie(x);
              setErreur("");
              lancer(x);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <ul className={styles.resultats} aria-live="polite">
        {etat?.autres.length ? (
          <li className={styles.resultatSeul}>
            {t.autreCandidat}{" "}
            {etat.autres.map((a, i) => (
              <span key={a.slug}>
                {i > 0 ? ", " : ""}
                {a.nomAffiche} : <a href={liens.fiche(a.slug)}>{t.voirSaFiche}</a>
              </span>
            ))}
            .
          </li>
        ) : null}
        {etat?.resultats.map((r) => (
          <li key={`${r.lien}-${r.titre}`}>
            <div>
              <span className={styles.genre}>{r.genre}</span>
              <span className={styles.verdict} data-ton={etiquetteResultat(r).ton}>
                {r.verdictSource ? verdictAttribue(r.verdictSource) : etiquetteResultat(r).libelle}
              </span>
            </div>
            <div>
              <b>{r.titre}</b>
              <p>{r.texte}</p>
              <button type="button" className={styles.lienBouton} onClick={() => ouvrir(section(r))}>
                {t.voirDansLaFiche}
              </button>
            </div>
          </li>
        ))}
        {etat && !etat.resultats.length && !etat.autres.length && !erreur ? (
          <li className={styles.resultatSeul}>{t.aucunResultat}</li>
        ) : null}
      </ul>
    </section>
  );
}
