import { useRef } from "react";
import { Photo } from "@/components/commun/Photo";
import { memoriserPaire } from "@/lib/paire-en-attente";
import { spectre, triptyque as t } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { initiales } from "@/lib/format";
import { VisuelFaceAFace, type CandidatVisuel } from "./VisuelFaceAFace";
import styles from "./Triptyque.module.css";

/* Triptyque de l'accueil (claude/decisions-vue-macro.md, entrée 13, variante B3 « verre liquide »). */

/** « Marine Le Pen » → « Le Pen » : le nom de famille, pour l'ordre alphabétique. */
const nomDeFamille = (nom: string) => nom.split(" ").slice(1).join(" ") || nom;

function visuel(cle: string, nom: string, photo: string | null): CandidatVisuel {
  return { cle, nom, nomDeFamille: nomDeFamille(nom), initiales: initiales(nom), photo };
}

/** Candidats du premier plan, avec la photo de leur fiche. */
const premierPlan: CandidatVisuel[] = spectre.premierPlan.map((slug) => {
  const f = fiches.find((x) => x.slug === slug);
  return visuel(slug, f?.candidat ?? slug, f?.photos[0]?.fichier ?? null);
});

/** Paire de la carte Face-à-face : seulement des candidats qui ont une fiche (comparables). */
const comparables = premierPlan.filter((c) => fiches.some((f) => f.slug === c.cle));

/** Les 7 candidats (premier plan et en retrait), par ordre alphabétique du nom. */
const tous: CandidatVisuel[] = [
  ...premierPlan,
  ...spectre.enRetrait.map((c) =>
    visuel(c.nom, c.nom, c.photo ?? fiches.find((x) => x.slug === c.fiche)?.photos[0]?.fichier ?? null),
  ),
].sort((a, b) => a.nomDeFamille.localeCompare(b.nomDeFamille, "fr"));

/* Décor de la carte 03 : position, taille, opacité et flou de chaque nom de thème (repris du prototype). */
const DECOR = [
  { left: 28, top: 96, taille: 46, opacite: 0.55, flou: 0 },
  { right: 26, top: 80, taille: 24, opacite: 0.22, flou: 2.5 },
  { left: 110, top: 176, taille: 32, opacite: 0.32, flou: 1 },
  { left: 36, top: 250, taille: 26, opacite: 0.18, flou: 3 },
  { right: 30, top: 262, taille: 38, opacite: 0.4, flou: 0.5 },
  { left: 64, top: 340, taille: 22, opacite: 0.14, flou: 4 },
  { right: 70, top: 360, taille: 28, opacite: 0.2, flou: 2 },
];

/** Verre liquide : assombrissement du bas de la carte et panneau de verre flottant sous le texte. */
function Verre() {
  return (
    <div className={styles.verre} aria-hidden="true">
      <i />
      <i />
    </div>
  );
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

export function Triptyque() {
  const paire = useRef<string[]>([]);
  return (
    <section className={styles.triptyque} aria-label="Portes d’entrée">
      <a href={t.candidats.href} className={styles.carte}>
        <div className={styles.image} aria-hidden="true">
          {tous.map((c, i) => (
            <div
              key={c.cle}
              className={styles.bande}
              style={{ left: `${(i * 100) / tous.length}%`, width: `${100 / tous.length}%` }}
            >
              <Photo src={c.photo} repli={<span className={styles.initiales}>{c.initiales}</span>} />
            </div>
          ))}
        </div>
        <Verre />
        <Contenu {...t.candidats} />
      </a>

      <a href={t.faceAFace.href} className={styles.carte} onClick={() => memoriserPaire(paire.current)}>
        <div className={styles.image} aria-hidden="true">
          <VisuelFaceAFace candidats={comparables} onTirage={(cles) => (paire.current = cles)} />
        </div>
        <span className={styles.vs} aria-hidden="true">
          vs
        </span>
        <Verre />
        <Contenu {...t.faceAFace} />
      </a>

      <div className={`${styles.carte} ${styles.inactive}`}>
        <div className={styles.image} aria-hidden="true">
          {t.themes.decor.map((mot, i) => {
            const d = DECOR[i % DECOR.length];
            return (
              <span
                key={mot}
                className={styles.motTheme}
                style={{
                  left: d.left,
                  right: d.right,
                  top: d.top,
                  fontSize: d.taille,
                  color: `rgba(243, 241, 234, ${d.opacite})`,
                  filter: d.flou ? `blur(${d.flou}px)` : undefined,
                }}
              >
                {mot}
              </span>
            );
          })}
        </div>
        <Verre />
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
