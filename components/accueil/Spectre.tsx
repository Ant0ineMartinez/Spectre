import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Medaillon } from "@/components/commun/Medaillon";
import { spectre } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { sources } from "@/data/fiches/sources";
import { initiales } from "@/lib/format";
import { melanger } from "@/lib/hasard";
import { liens as routes } from "@/lib/routes";
import type { CandidatEnRetrait } from "@/lib/types";
import styles from "./Spectre.module.css";

/* Géométrie de la scène (prototype vue macro : 1 360 × 480 px). */
const LARGEUR = 1360;
const HAUTEUR = 480;
const EMPLACEMENTS = [
  { x: 240, y: 100 },
  { x: 533, y: 300 },
  { x: 827, y: 100 },
  { x: 1120, y: 300 },
];
const DEMI_ORBITE = { x: 178, y: 55.5 };
const DUREE_ORBITE = 120; // secondes pour un tour

/* Candidats en retrait (entrées 8 et 11) : 6 emplacements fixes, 3 de chaque côté. */
const EMPLACEMENTS_RETRAIT = {
  gauche: [
    { x: 70, y: 260 },
    { x: 190, y: 420 },
    { x: 320, y: 200 },
  ],
  droite: [
    { x: 1290, y: 200 },
    { x: 1170, y: 430 },
    { x: 1040, y: 40 },
  ],
};

type Repere = { c: string; theme: string };
type Retrait = CandidatEnRetrait & { x: number; y: number; photoAffichee: string | null };

const fiche = (slug: string) => fiches.find((f) => f.slug === slug);
const nomDe = (slug: string) => fiche(slug)?.candidat ?? slug;
const photoDe = (slug: string) => fiche(slug)?.photos[0]?.fichier ?? null;
const position = (c: string, theme: string) => spectre.positions[c]?.[theme];
const titreSource = (cle: string) => sources[cle]?.titre ?? cle;
const memeRepere = (a: Repere | null, c: string, theme: string) => !!a && a.c === c && a.theme === theme;

/** Candidats du premier plan qui ont la même position que `c` sur le thème (même groupe). */
function memePosition(c: string, theme: string): string[] {
  const groupe = position(c, theme)?.groupe;
  if (!groupe) return [];
  return spectre.premierPlan.filter((x) => x !== c && position(x, theme)?.groupe === groupe);
}

/**
 * Répartit les candidats en retrait : le côté qui en reçoit le plus et les emplacements sont tirés au
 * sort à chaque visite, pour que gauche et droite ne suggèrent aucune orientation politique.
 */
function placerEnRetrait(liste: CandidatEnRetrait[]): Retrait[] {
  const [principal, secondaire] = melanger([EMPLACEMENTS_RETRAIT.gauche, EMPLACEMENTS_RETRAIT.droite]);
  const nbPrincipal = Math.ceil(liste.length / 2);
  const places = [...melanger(principal).slice(0, nbPrincipal), ...melanger(secondaire).slice(0, liste.length - nbPrincipal)];
  return melanger(liste).map((c, i) => ({
    ...c,
    ...places[i],
    photoAffichee: c.photo ?? (c.fiche ? photoDe(c.fiche) : null),
  }));
}

/** Mise à l'échelle de la scène quand l'écran fait moins de 1 360 px. */
function useEchelle() {
  const ref = useRef<HTMLDivElement>(null);
  const [echelle, setEchelle] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesurer = () => setEchelle(Math.min(1, el.clientWidth / LARGEUR));
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, echelle };
}

export function Spectre() {
  // Tirages au sort faits dans le navigateur : la page publiée ne fige pas une disposition.
  const [ordre, setOrdre] = useState<string[] | null>(null);
  const [retraits, setRetraits] = useState<Retrait[]>([]);
  const [survol, setSurvol] = useState<Repere | null>(null);
  const [epingle, setEpingle] = useState<Repere | null>(null);
  const [pause, setPause] = useState(false);
  const { ref, echelle } = useEchelle();
  const t = spectre.textes;
  const premierPlan = spectre.premierPlan;

  useEffect(() => {
    setOrdre(melanger(premierPlan));
    setRetraits(placerEnRetrait(spectre.enRetrait));
  }, [premierPlan]);

  // Le bouton de pause arrête aussi les halos de fond.
  useEffect(() => {
    document.documentElement.dataset.animations = pause ? "pause" : "";
    return () => {
      delete document.documentElement.dataset.animations;
    };
  }, [pause]);

  // Un clic fige la bulle, un second clic sur le même point la ferme (entrée 12) ; Échap aussi.
  useEffect(() => {
    if (!epingle) return;
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setEpingle(null);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [epingle]);

  const emplacement = useMemo(() => {
    const e: Record<string, { x: number; y: number }> = {};
    (ordre ?? premierPlan).forEach((c, i) => (e[c] = EMPLACEMENTS[i]));
    return e;
  }, [ordre, premierPlan]);

  // Une bulle épinglée reste ouverte ; le survol d'un autre point l'emporte le temps du survol.
  const actif = survol ?? epingle;
  const traits = actif
    ? memePosition(actif.c, actif.theme).map((c) => {
        const a = emplacement[actif.c];
        const b = emplacement[c];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return { c, left: a.x, top: a.y, largeur: Math.hypot(dx, dy), angle: (Math.atan2(dy, dx) * 180) / Math.PI };
      })
    : [];

  return (
    <div className={styles.spectre}>
      {/* ── Grand écran : la scène des orbites ── */}
      <div ref={ref} className={styles.cadre} style={{ height: HAUTEUR * echelle }}>
        <div
          className={styles.scene}
          style={{ transform: `scale(${echelle})` }}
          data-pause={pause || epingle ? "" : undefined}
          data-pret={ordre ? "" : undefined}
          role="group"
          aria-label={`Le spectre des positions${spectre.fictif ? ` · ${t.fictif}` : ""}`}
        >
          {traits.map((l) => (
            <div
              key={l.c}
              className={styles.lien}
              aria-hidden="true"
              style={{ left: l.left, top: l.top, width: l.largeur, transform: `rotate(${l.angle}deg)` }}
            />
          ))}

          {retraits.map((r, i) => {
            const contenu = (
              <>
                <span className={styles.retraitAnneau} aria-hidden="true" />
                <span className={styles.retraitEtoile} style={{ animationDelay: `${-i * 1.7}s` }} aria-hidden="true">
                  <Medaillon photo={r.photoAffichee} repli={initiales(r.nom)} taille={30} />
                </span>
                <span className={styles.retraitBulle} aria-hidden="true">
                  {r.nom} · {t.positionsAVenir}
                </span>
              </>
            );
            const style = { left: r.x - 60, top: r.y - 19 };
            return r.fiche ? (
              <a
                key={r.nom}
                href={routes.fiche(r.fiche)}
                className={styles.retrait}
                style={style}
                aria-label={`${r.nom}, ${t.enRetrait} : ${t.positionsAVenir}. Ouvrir sa fiche.`}
              >
                {contenu}
              </a>
            ) : (
              <div
                key={r.nom}
                className={styles.retrait}
                style={style}
                role="img"
                aria-label={`${r.nom}, ${t.enRetrait} : ${t.positionsAVenir}`}
              >
                {contenu}
              </div>
            );
          })}

          {(ordre ?? premierPlan).map((c, i) => {
            const pos = emplacement[c];
            return (
              <div
                key={c}
                className={styles.systeme}
                style={{ left: pos.x - DEMI_ORBITE.x, top: pos.y - DEMI_ORBITE.y, zIndex: actif?.c === c ? 5 : 1 }}
              >
                <div className={styles.orbite} aria-hidden="true" />
                <div className={styles.satellites}>
                  {spectre.themes.map((theme, j) => {
                    const p = position(c, theme.id);
                    if (!p) return null;
                    const ouvert = memeRepere(actif, c, theme.id);
                    const fige = memeRepere(epingle, c, theme.id);
                    const partenaires = memePosition(c, theme.id);
                    const idBulle = `bulle-${c}-${theme.id}`;
                    const source = sources[p.source];
                    return (
                      <div
                        key={theme.id}
                        className={styles.satellite}
                        data-actif={ouvert ? "" : undefined}
                        style={{ "--depart": `${(((j * 30 + i * 7) % DUREE_ORBITE) / DUREE_ORBITE) * 100}%` } as CSSProperties}
                      >
                        <button
                          type="button"
                          className={styles.point}
                          aria-label={`${nomDe(c)} · ${theme.libelle.toLowerCase()} : ${p.court}`}
                          aria-expanded={fige}
                          aria-controls={ouvert ? idBulle : undefined}
                          onMouseEnter={() => setSurvol({ c, theme: theme.id })}
                          onMouseLeave={() => setSurvol(null)}
                          onFocus={() => setSurvol({ c, theme: theme.id })}
                          onBlur={() => setSurvol(null)}
                          onClick={() => setEpingle(fige ? null : { c, theme: theme.id })}
                        >
                          <span className={styles.pastille} />
                        </button>
                        <div className={styles.etiquette} aria-hidden="true">
                          <span className={styles.surtitre}>{theme.libelle}</span>
                          <span className={styles.etiquetteTexte}>{p.court}</span>
                        </div>
                        {ouvert && (
                          <div id={idBulle} className={styles.bulle} role={fige ? "region" : "tooltip"} aria-label={fige ? `${nomDe(c)} · ${theme.libelle.toLowerCase()}` : undefined} data-fige={fige ? "" : undefined}>
                            <span className={styles.surtitre}>
                              {theme.libelle} · {theme.titre.toUpperCase()}
                            </span>
                            <span className={styles.bulleTexte}>{p.detail}</span>
                            <span className={styles.bulleSource}>
                              {t.source}{" "}
                              {fige && source ? (
                                <a href={source.url} target="_blank" rel="noopener noreferrer">
                                  {source.titre}
                                </a>
                              ) : (
                                titreSource(p.source)
                              )}
                            </span>
                            {partenaires.length > 0 && (
                              <span className={styles.bulleMeme}>
                                <span className={styles.bulleTrait} />
                                {t.memePosition} : {partenaires.map(nomDe).join(", ")}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <Medaillon photo={photoDe(c)} repli={initiales(nomDe(c))} taille={52} className={styles.etoile} />
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Petit écran : la liste des candidats et de leurs positions ── */}
      <ul className={styles.liste} aria-label="Le spectre des positions">
        {(ordre ?? premierPlan).map((c) => (
          <li key={c} className={styles.carte}>
            <div className={styles.carteTete}>
              <Medaillon photo={photoDe(c)} repli={initiales(nomDe(c))} taille={44} className={styles.etoile} />
              <h2 className={styles.carteNom}>
                <a href={routes.fiche(c)}>{nomDe(c)}</a>
              </h2>
            </div>
            <ul className={styles.carteMesures}>
              {spectre.themes.map((theme) => {
                const p = position(c, theme.id);
                if (!p) return null;
                const source = sources[p.source];
                const partenaires = memePosition(c, theme.id);
                return (
                  <li key={theme.id}>
                    <span className={styles.surtitre}>{theme.libelle}</span>
                    <span className={styles.carteMesure}>{p.court}</span>
                    <span className={styles.carteDetail}>{p.detail}</span>
                    {partenaires.length > 0 && (
                      <span className={styles.bulleMeme}>
                        <span className={styles.bulleTrait} />
                        {t.memePosition} : {partenaires.map(nomDe).join(", ")}
                      </span>
                    )}
                    <span className={styles.bulleSource}>
                      {t.source}{" "}
                      {source ? (
                        <a href={source.url} target="_blank" rel="noopener noreferrer">
                          {titreSource(p.source)}
                        </a>
                      ) : (
                        p.source
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>

      {retraits.length > 0 && (
        <ul className={styles.listeRetrait} aria-label={`Candidats ${t.enRetrait}`}>
          {retraits.map((r) => (
            <li key={r.nom}>
              <Medaillon photo={r.photoAffichee} repli={initiales(r.nom)} taille={30} />
              {r.fiche ? <a href={routes.fiche(r.fiche)}>{r.nom}</a> : <span>{r.nom}</span>}
              <small>{t.positionsAVenir}</small>
            </li>
          ))}
        </ul>
      )}

      {/* Pas de légende sous la scène (entrée 10) ; le bouton de pause reste, pour l'accessibilité. */}
      <div className={styles.pied}>
        <button type="button" className={styles.pause} aria-pressed={pause} onClick={() => setPause((v) => !v)}>
          {pause ? t.reprise : t.pause}
        </button>
      </div>
    </div>
  );
}
