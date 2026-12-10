import { useEffect, useRef, useState, type ReactNode } from "react";
import { texteFiche } from "@/data/fiche";
import { sources } from "@/data/fiches/sources";
import { NIVEAUX_PREUVE } from "@/lib/libelles";
import { chiffrePrincipal, lignesChiffres } from "@/lib/chiffres";
import { dateLongue } from "@/lib/fiche";
import { prendreMesureVisee, surMesureVisee } from "@/lib/mesure-visee";
import { mouvementReduit } from "@/lib/mouvement";
import type { Alliance, CleSource, Mesure, NiveauPreuve, VoteDetaille } from "@/lib/types";
import styles from "./fiche.module.css";

const t = texteFiche.carte;

export function BadgePreuve({ niveau }: { niveau: NiveauPreuve }) {
  return (
    <span className={styles.badge} data-niveau={niveau} title={NIVEAUX_PREUVE[niveau].definition}>
      {NIVEAUX_PREUVE[niveau].libelle}
    </span>
  );
}

/** Liens vers les sources citées, avec la nature ou la ligne éditoriale du média. */
export function ListeSources({ cles }: { cles: CleSource[] }) {
  const connues = cles.filter((k) => sources[k]);
  if (!connues.length) return null;
  return (
    <div className={styles.sources}>
      {connues.map((k) => (
        <a key={k} href={sources[k].url}>
          {sources[k].titre} <small>· {sources[k].nature}</small>
        </a>
      ))}
    </div>
  );
}

export function Deplier({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <details className={styles.deplier}>
      <summary>{titre}</summary>
      {children}
    </details>
  );
}

function Comparer({ consensus, discute }: { consensus?: string[]; discute?: string[] }) {
  if (!consensus?.length && !discute?.length) return null;
  return (
    <Deplier titre={t.comparer}>
      <div className={styles.comparer}>
        <div>
          <b>{t.consensus}</b>
          <ul>{consensus?.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div>
          <b>{t.discute}</b>
          <ul>{discute?.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
    </Deplier>
  );
}

function VerdictJuridique({ texte }: { texte?: string }) {
  if (!texte) return null;
  return (
    <div className={styles.verdictJuridique}>
      <small>{t.verdictJuridique}</small>
      <b>{texte}</b>
    </div>
  );
}

/** Bloc repliable « Les chiffres » : auteur, orientation, date, programme, sources, vérification. */
function LesChiffres({ m }: { m: Mesure }) {
  const lignes = lignesChiffres(m);
  if (!lignes.length && !m.verifie) return null;
  return (
    <Deplier titre={t.lesChiffres}>
      <div className={styles.lesChiffres}>
        {lignes.length ? (
          <ul>
            {lignes.map((l, i) => (
              <li key={i}>
                <b>{l.genre} :</b> {l.texte}
                <br />
                <small>
                  {l.auteur} · {l.date} · programme {l.programme}
                </small>
                <ListeSources cles={l.sources} />
              </li>
            ))}
          </ul>
        ) : (
          <p>{t.aucunChiffre}</p>
        )}
        {m.verifie ? <p className={styles.nuance}>{t.verifieLe(dateLongue(m.verifie))}</p> : null}
      </div>
    </Deplier>
  );
}

/** Mesure du programme : l'essentiel visible, la proposition et le détail repliés. */
export function CarteMesure({ m }: { m: Mesure }) {
  const [ouvert, setOuvert] = useState(false);
  const structure = chiffrePrincipal(m);
  const carte = useRef<HTMLElement>(null);
  const detail = useRef<HTMLDetailsElement>(null);

  // « Voir la mesure discutée » (Son programme en bref) : la carte s'ouvre et se place à l'écran.
  useEffect(() => {
    const montrer = () => {
      if (!prendreMesureVisee(m.id)) return;
      if (detail.current) detail.current.open = true;
      // Après le placement de la barre d'onglets par la page.
      window.setTimeout(() => carte.current?.scrollIntoView({ block: "start", behavior: mouvementReduit() ? "auto" : "smooth" }), 80);
    };
    montrer();
    return surMesureVisee(montrer);
  }, [m.id]);

  return (
    <article id={`m-${m.id}`} ref={carte} className={styles.carte}>
      <div className={styles.carteTete}>
        <h3>{m.titre}</h3>
        <BadgePreuve niveau={m.niveau} />
      </div>
      {m.chiffre ? (
        <div className={styles.chiffre}>{m.chiffre}</div>
      ) : structure ? (
        <div>
          <div className={styles.chiffre}>{structure.principal}</div>
          <p className={styles.legendeChiffre}>{structure.legende}</p>
        </div>
      ) : null}
      <p className={styles.resume}>{m.resume || m.reproche}</p>
      <VerdictJuridique texte={m.verdictJuridique} />
      <details ref={detail} className={styles.detail} onToggle={(e) => setOuvert(e.currentTarget.open)}>
        <summary>{ouvert ? t.masquerDetail : t.voirDetail}</summary>
        <div className={styles.detailCorps}>
          <div className={styles.proposition}>
            <b>{t.proposition}</b>
            <p>{m.proposition}</p>
          </div>
          <p>
            <b className={styles.etiquette}>{t.reproche}</b> {m.reproche}
          </p>
          <LesChiffres m={m} />
          {m.impactEconomique ? (
            <Deplier titre={t.impact}>
              <div className={styles.impact}>
                <dl>
                  <dt>{t.retombees}</dt>
                  <dd>{m.impactEconomique.retombees}</dd>
                  <dt>{t.viable}</dt>
                  <dd>
                    <b>{m.impactEconomique.viable.verdict}</b>
                    {m.impactEconomique.viable.texte}
                  </dd>
                  <dt>{t.souhaitable}</dt>
                  <dd>{m.impactEconomique.souhaitable}</dd>
                </dl>
              </div>
            </Deplier>
          ) : null}
          {m.pointDeVue ? (
            <Deplier titre={t.pointDeVue}>
              <div className={styles.pointDeVue}>
                <b>{m.pointDeVue.auteur.charAt(0).toUpperCase() + m.pointDeVue.auteur.slice(1)}</b>
                <p>{m.pointDeVue.texte}</p>
                {m.pointDeVue.nuance ? <p className={styles.nuance}>{m.pointDeVue.nuance}</p> : null}
              </div>
            </Deplier>
          ) : null}
          <Comparer consensus={m.consensus} discute={m.discute} />
          {m.contexte ? (
            <Deplier titre={t.contexte}>
              <div className={styles.encart}>{m.contexte}</div>
            </Deplier>
          ) : null}
          <ListeSources cles={m.sources} />
        </div>
      </details>
    </article>
  );
}

/** Alliance ou vote détaillé : tout est visible, la comparaison est repliée. */
export function CarteSimple({ c }: { c: Alliance | VoteDetaille }) {
  const sousTitre = "contexte" in c ? c.contexte : undefined;
  const chiffre = "position" in c ? c.position : c.chiffre;
  return (
    <article className={styles.carte}>
      <div className={styles.carteTete}>
        <h3>{c.titre}</h3>
        <BadgePreuve niveau={c.niveau} />
      </div>
      {sousTitre ? <p className={styles.sousTitre}>{sousTitre}</p> : null}
      {chiffre ? <div className={styles.chiffre}>{chiffre}</div> : null}
      <p>{c.texte}</p>
      <Comparer consensus={c.consensus} discute={c.discute} />
      <ListeSources cles={c.sources} />
    </article>
  );
}

export function Avertissement({ children }: { children: ReactNode }) {
  return <p className={styles.avertissement}>{children}</p>;
}

export function SectionVide() {
  return <p className={styles.vide}>{texteFiche.sectionVide}</p>;
}
