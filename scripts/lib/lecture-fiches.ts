/*
  Lecture brute de l'artefact Fiches, sans exécuter son code.
  - data/candidats.js : toutes les données (objet FICHES, sans HTML depuis la version 1796808815-3cc6).
  - index.html : seulement la liste des mots vides de la recherche (STOP).
  La traduction vers le modèle du site se fait dans import-fiches.ts.
*/
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { Evaluateur } from "./evaluateur";

export type Brut = Record<string, unknown>;

export type LectureFiches = {
  maj: string;
  ordre: string[];
  avenir: { candidat: string; partiCourt: string }[];
  slugs: Record<string, string>;
  noms: Record<string, string[]>;
  nomsExtra: string[];
  synonymes: string[][];
  themes: Record<string, string>;
  evaluateurs: Record<string, Brut>;
  sources: Record<string, { n: string; u: string; o: string }>;
  candidats: Record<string, Brut>;
  motsVides: string[];
};

const CLES_FICHES = ["maj", "ordre", "avenir", "slug", "noms", "nomsExtra", "synonymes", "themes", "evaluateurs", "sources", "candidats"];

export function lireFiches(dossier: string): LectureFiches {
  const code = readFileSync(join(dossier, "data", "candidats.js"), "utf8");
  const F = new Evaluateur(code).valeur("FICHES") as Brut;
  const inconnues = Object.keys(F).filter((k) => !CLES_FICHES.includes(k));
  if (inconnues.length) {
    throw new Error(`Clé inconnue dans FICHES : ${inconnues.join(", ")}. Mettre à jour scripts/lib/lecture-fiches.ts.`);
  }

  // Mots vides : seule donnée encore dans le code de la page.
  const html = readFileSync(join(dossier, "index.html"), "utf8");
  const document = new JSDOM(html).window.document; // analyse seulement : aucun script n'est exécuté
  const script = [...document.querySelectorAll("script:not([src])")]
    .map((s) => s.textContent ?? "")
    .find((t) => t.includes("const STOP="));
  if (!script) throw new Error("Liste des mots vides introuvable dans index.html (const STOP=)");
  const motsVides = [...(new Evaluateur(script).valeur("STOP") as Set<string>)];

  return {
    maj: String(F.maj),
    ordre: F.ordre as string[],
    avenir: F.avenir as LectureFiches["avenir"],
    slugs: F.slug as Record<string, string>,
    noms: F.noms as Record<string, string[]>,
    nomsExtra: (F.nomsExtra as string[]) ?? [],
    synonymes: F.synonymes as string[][],
    themes: (F.themes as Record<string, string>) ?? {},
    evaluateurs: (F.evaluateurs as Record<string, Brut>) ?? {},
    sources: F.sources as LectureFiches["sources"],
    candidats: F.candidats as Record<string, Brut>,
    motsVides,
  };
}
