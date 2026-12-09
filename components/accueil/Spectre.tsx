import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { spectre } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { formaterValeur, initiales } from "@/lib/format";
import { melanger } from "@/lib/hasard";
import { liens as routes } from "@/lib/routes";
import type { CandidatEnRetrait, MesurePhare } from "@/lib/types";
import { Medaillon } from "@/components/commun/Medaillon";
import styles from "./Spectre.module.css";

/* Géométrie de la scène (prototype vue macro, entrée 2 : 1 360 × 480 px). */
const LARGEUR = 1360;
const HAUTEUR = 480;
const EMPLACEMENTS = [
  { x: 240, y: 100 },
  { x: 533, y: 300 },
  { x: 827, y: 100 },
  { x: 1120, y: 300 },
];
const DEMI_ORBITE = { x: 178, y: 55.5 };
const AXE = { debut: 140, fin: 1220, y: 270, ecartLigne: 70, inconnusY: 410, inconnusX: 425, inconnusPas: 170 };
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

type Retrait = CandidatEnRetrait & { x: number; y: number; photoAffichee: string | null };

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
    photoAffichee: c.photo ?? fiches.find((f) => f.slug === c.fiche)?.photos[0]?.fichier ?? null,
  }));
}

type Repere = { c: string; m: string };
type Props = { photos: Record<string, string | null> };

const MESURES = new Map(spectre.mesures.map((m) => [m.id, m]));
const mesure = (id: string) => MESURES.get(id) as MesurePhare;
const libelleDe = (id: string) => spectre.candidats.find((c) => c.id === id)?.libelle ?? id;
const ids = spectre.candidats.map((c) => c.id);

/** Candidats qui partagent la position de `c` sur la mesure `m`. */
function memePosition(c: string, m: string): string[] {
  const v = mesure(m).valeurs[c];
  return v == null ? [] : ids.filter((x) => x !== c && mesure(m).valeurs[x] === v);
}

/** Positions sur l'axe chiffré d'une mesure : les égalités s'empilent, les inconnus vont en bas. */
function positionsSurAxe(m: MesurePhare) {
  const positions: Record<string, { x: number; y: number; connu: boolean }> = {};
  const vus = new Map<number, number>();
  let k = 0;
  for (const c of ids) {
    const v = m.valeurs[c];
    if (v == null) {
      positions[c] = { x: AXE.inconnusX + k * AXE.inconnusPas, y: AXE.inconnusY, connu: false };
      k++;
      continue;
    }
    const ligne = vus.get(v) ?? 0;
    vus.set(v, ligne + 1);
    positions[c] = {
      x: AXE.debut + ((v - m.min) / (m.max - m.min)) * (AXE.fin - AXE.debut),
      y: AXE.y - ligne * AXE.ecartLigne,
      connu: true,
    };
  }
  return positions;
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

export function Spectre({ photos }: Props) {
  // Tirage au sort fait dans le navigateur : la page statique ne fige pas une disposition.
  const [ordre, setOrdre] = useState<string[] | null>(null);
  const [retraits, setRetraits] = useState<Retrait[]>([]);
  const [survol, setSurvol] = useState<Repere | null>(null);
  const [axe, setAxe] = useState<string | null>(null);
  const [pause, setPause] = useState(false);
  const { ref, echelle } = useEchelle();
  const boutonRetour = useRef<HTMLButtonElement>(null);
  const t = spectre.textes;

  useEffect(() => {
    setOrdre(melanger(ids));
    setRetraits(placerEnRetrait(spectre.enRetrait));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.animations = pause ? "pause" : "";
    return () => {
      delete document.documentElement.dataset.animations;
    };
  }, [pause]);

  const revenir = useCallback(() => {
    setAxe(null);
    setSurvol(null);
  }, []);

  useEffect(() => {
    if (!axe) return;
    boutonRetour.current?.focus();
    const echap = (e: KeyboardEvent) => e.key === "Escape" && revenir();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [axe, revenir]);

  const emplacement = useMemo(() => {
    const e: Record<string, { x: number; y: number }> = {};
    (ordre ?? ids).forEach((c, i) => (e[c] = EMPLACEMENTS[i]));
    return e;
  }, [ordre]);

  const mesureAxe = axe ? mesure(axe) : null;
  const surAxe = mesureAxe ? positionsSurAxe(mesureAxe) : null;
  const survolActif = axe ? null : survol;

  const liens = survolActif
    ? memePosition(survolActif.c, survolActif.m).map((c) => {
        const a = emplacement[survolActif.c];
        const b = emplacement[c];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return { c, left: a.x, top: a.y, largeur: Math.hypot(dx, dy), angle: (Math.atan2(dy, dx) * 180) / Math.PI };
      })
    : [];

  const annonce = mesureAxe
    ? `${t.alignes} : ${mesureAxe.titre}. ` +
      ids
        .map((c) => {
          const v = mesureAxe.valeurs[c];
          return `${libelleDe(c)} : ${v == null ? t.sansPosition : formaterValeur(v, mesureAxe.format)}`;
        })
        .join(" ; ")
    : "";


  return (
    <div className={styles.spectre}>
      {/* ── Grand écran : la scène des orbites ── */}
      <div ref={ref} className={styles.cadre} style={{ height: HAUTEUR * echelle }}>
        <div
          className={styles.scene}
          style={{ transform: `scale(${echelle})` }}
          data-pause={pause || axe ? "" : undefined}
          data-pret={ordre ? "" : undefined}
          role="group"
          aria-label={`Le spectre des positions${spectre.fictif ? ` · ${t.fictif}` : ""}`}
        >
          {/* Axe chiffré, visible quand une mesure est choisie */}
          <div className={styles.axe} aria-hidden="true" data-visible={mesureAxe ? "" : undefined}>
            {mesureAxe && (
              <>
                <div className={styles.axeTitre}>
                  <p className={styles.surtitre}>{mesureAxe.theme}</p>
                  <p className={styles.axeNom}>{mesureAxe.titre}</p>
                </div>
                <div className={styles.axeLigne} />
                {mesureAxe.graduations.map((g) => {
                  const x = AXE.debut + ((g - mesureAxe.min) / (mesureAxe.max - mesureAxe.min)) * (AXE.fin - AXE.debut);
                  return (
                    <div key={g}>
                      <div className={styles.graduation} style={{ left: x }} />
                      <div className={styles.graduationTexte} style={{ left: x }}>
                        {formaterValeur(g, mesureAxe.format)}
                      </div>
                    </div>
                  );
                })}
                <div className={styles.inconnusLigne} />
                <p className={styles.inconnusTexte}>{t.sansPosition}</p>
              </>
            )}
          </div>

          {mesureAxe && (
            <button ref={boutonRetour} type="button" className={styles.retour} onClick={revenir}>
              {t.retour}
            </button>
          )}

          {liens.map((l) => (
            <div
              key={l.c}
              className={styles.lien}
              aria-hidden="true"
              style={{ left: l.left, top: l.top, width: l.largeur, transform: `rotate(${l.angle}deg)` }}
            />
          ))}

          {retraits.map((r, i) => {
            const libelle = `${r.nom} · ${t.positionsAVenir}`;
            const contenu = (
              <>
                <span className={styles.retraitAnneau} aria-hidden="true" />
                <span className={styles.retraitEtoile} style={{ animationDelay: `${-i * 1.7}s` }} aria-hidden="true">
                  <Medaillon photo={r.photoAffichee} repli={initiales(r.nom)} taille={30} />
                </span>
                <span className={styles.retraitBulle} aria-hidden="true">
                  {libelle}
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
                data-cache={mesureAxe ? "" : undefined}
                tabIndex={mesureAxe ? -1 : undefined}
                aria-label={`${r.nom}, ${t.enRetrait} : ${t.positionsAVenir}. Ouvrir sa fiche.`}
              >
                {contenu}
              </a>
            ) : (
              <div
                key={r.nom}
                className={styles.retrait}
                style={style}
                data-cache={mesureAxe ? "" : undefined}
                role="img"
                aria-label={`${r.nom}, ${t.enRetrait} : ${t.positionsAVenir}`}
              >
                {contenu}
              </div>
            );
          })}

          {(ordre ?? ids).map((c, i) => {
            const pos = surAxe ? surAxe[c] : emplacement[c];
            const connu = surAxe ? surAxe[c].connu : true;
            const valeurAxe = mesureAxe ? mesureAxe.valeurs[c] : undefined;
            const estSurvole = survolActif?.c === c;
            return (
              <div
                key={c}
                className={styles.systeme}
                style={{ left: pos.x - DEMI_ORBITE.x, top: pos.y - DEMI_ORBITE.y, zIndex: estSurvole ? 5 : 1 }}
              >
                <div className={styles.orbite} aria-hidden="true" data-cache={mesureAxe ? "" : undefined} />
                <div className={styles.satellites} data-cache={mesureAxe ? "" : undefined} inert={mesureAxe ? true : undefined}>
                  {spectre.orbites[c].map((mid, j) => {
                    const m = mesure(mid);
                    const actif = survolActif?.c === c && survolActif.m === mid;
                    const partenaires = memePosition(c, mid);
                    const proposition = m.propositions[c] ?? m.titre;
                    return (
                      <div
                        key={mid}
                        className={styles.satellite}
                        data-actif={actif ? "" : undefined}
                        style={{ "--depart": `${(((j * 30 + i * 7) % DUREE_ORBITE) / DUREE_ORBITE) * 100}%` } as CSSProperties}
                      >
                        <button
                          type="button"
                          className={styles.point}
                          aria-label={`${libelleDe(c)} · ${m.theme.toLowerCase()} : ${proposition}. ${m.sources[c] ?? ""}. ${t.aideClic}.`}
                          onMouseEnter={() => setSurvol({ c, m: mid })}
                          onMouseLeave={() => setSurvol(null)}
                          onFocus={() => setSurvol({ c, m: mid })}
                          onBlur={() => setSurvol(null)}
                          onClick={() => {
                            setAxe(mid);
                            setSurvol(null);
                          }}
                        >
                          <span className={styles.pastille} />
                        </button>
                        <div className={styles.etiquette} aria-hidden="true">
                          <span className={styles.surtitre}>{m.theme}</span>
                          <span className={styles.etiquetteTexte}>{m.libellesCourts[c] ?? m.titre}</span>
                        </div>
                        {actif && (
                          <div className={styles.bulle} role="tooltip">
                            <span className={styles.surtitre}>
                              {m.theme} · {m.titre.toUpperCase()}
                            </span>
                            <span className={styles.bulleTexte}>{proposition}</span>
                            <span className={styles.bulleSource}>{m.sources[c]}</span>
                            {partenaires.length > 0 && (
                              <span className={styles.bulleMeme}>
                                <span className={styles.bulleTrait} />
                                {t.memePosition} : {partenaires.map(libelleDe).join(", ")}
                              </span>
                            )}
                            <span className={styles.bulleAide}>{t.aideClic}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <Medaillon
                  photo={photos[c] ?? null}
                  repli={c}
                  taille={52}
                  className={`${styles.etoile} ${!connu ? styles.etoileEstompee : ""}`}
                />
                {valeurAxe !== undefined && (
                  <div className={styles.valeur} aria-hidden="true">
                    {valeurAxe == null ? t.sansPosition : formaterValeur(valeurAxe, mesureAxe!.format)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Petit écran : la liste des candidats et de leurs mesures ── */}
      <ul className={styles.liste} aria-label={`Le spectre des positions${spectre.fictif ? ` · ${t.fictif}` : ""}`}>
        {(ordre ?? ids).map((c) => (
          <li key={c} className={styles.carte}>
            <div className={styles.carteTete}>
              <Medaillon photo={photos[c] ?? null} repli={c} taille={44} className={styles.etoile} />
              <h2 className={styles.carteNom}>{libelleDe(c)}</h2>
            </div>
            <ul className={styles.carteMesures}>
              {spectre.orbites[c].map((mid) => {
                const m = mesure(mid);
                return (
                  <li key={mid}>
                    <span className={styles.surtitre}>{m.theme}</span>
                    <span className={styles.carteMesure}>{m.propositions[c] ?? m.titre}</span>
                    <span className={styles.bulleSource}>{m.sources[c]}</span>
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

      {/* La légende sous la scène est supprimée (entrée 10) ; le bouton de pause reste, pour l'accessibilité. */}
      <div className={styles.pied}>
        <button type="button" className={styles.pause} aria-pressed={pause} onClick={() => setPause((p) => !p)}>
          {pause ? t.reprise : t.pause}
        </button>
      </div>

      <p className="visuellement-cache" aria-live="polite">
        {annonce}
      </p>
    </div>
  );
}
