/*
  Lecture brute de l'artefact Fiches (index.html + data/candidats.js), sans exécuter son code.
  Produit les objets tels que l'artefact les définit (clés abrégées) ; la traduction vers le
  modèle du site se fait dans import-fiches.ts.
*/
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { Evaluateur, evaluerIIFE } from "./evaluateur";

export type Brut = Record<string, unknown>;

export type LectureFiches = {
  sources: Record<string, { n: string; u: string; o: string }>;
  candidats: Record<string, Brut>;
  noms: Record<string, string[]>;
  slugs: Record<string, string>;
  synonymes: string[][];
  motsVides: string[];
  nomsGeneriques: string[];
  /** Photos intégrées en base64 dans index.html, par texte alternatif. */
  photosIntegrees: Record<string, { type: string; donnees: Buffer }>;
};

/** Marqueur laissé dans un texte à la place des liens de sources générés par `src([...])`. */
export const MARQUEUR_SOURCES = /⟦src:([^⟧]*)⟧/g;

export function lireFiches(dossier: string): LectureFiches {
  const html = readFileSync(join(dossier, "index.html"), "utf8");
  const codeDonnees = readFileSync(join(dossier, "data", "candidats.js"), "utf8");
  const dom = new JSDOM(html); // analyse seulement : aucun script n'est exécuté
  const document = dom.window.document;

  const scriptPrincipal = [...document.querySelectorAll("script:not([src])")]
    .map((s) => s.textContent ?? "")
    .find((t) => t.includes("const DATA="));
  if (!scriptPrincipal) throw new Error("Script principal des Fiches introuvable (const DATA=)");

  const crochets = {
    document,
    window: {},
    Object: { values: Object.values },
    T0: (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`Élément introuvable dans index.html : ${sel}`);
      return el.textContent ?? "";
    },
    $q: (sel: string) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`Élément introuvable dans index.html : ${sel}`);
      return el;
    },
    src: (cles: string[]) => `⟦src:${cles.join(",")}⟧`,
    sl: (cles: string[]) => `⟦src:${cles.join(",")}⟧`,
  };

  const ev = new Evaluateur(scriptPrincipal, crochets);
  const fiches = evaluerIIFE(codeDonnees, "FICHES", crochets) as {
    S: LectureFiches["sources"];
    HN: Record<string, string[]>;
    SLUG: Record<string, string>;
    SYN: string[][];
    DATA: Record<string, Brut>;
  };

  const dataPage = ev.valeur("DATA") as Record<string, Brut>;
  const sourcesPage = ev.valeur("S") as LectureFiches["sources"];
  const nomsPage = ev.valeur("HN") as Record<string, string[]>;
  const slugsPage = ev.valeur("SLUG") as Record<string, string>;
  const synPage = ev.valeur("SYN") as string[][];
  const stop = ev.valeur("STOP") as Set<string> | undefined;
  const tousLesNoms = ev.valeur("NAMES") as Set<string>;

  const photosIntegrees: LectureFiches["photosIntegrees"] = {};
  for (const img of document.querySelectorAll('img[src^="data:image/"]')) {
    const m = /^data:image\/(\w+);base64,(.*)$/s.exec(img.getAttribute("src") ?? "");
    const alt = img.getAttribute("alt") ?? "";
    if (m && alt && !photosIntegrees[alt]) photosIntegrees[alt] = { type: m[1], donnees: Buffer.from(m[2], "base64") };
  }

  return {
    sources: { ...sourcesPage, ...fiches.S },
    candidats: { ...dataPage, ...fiches.DATA },
    noms: { ...nomsPage, ...fiches.HN },
    slugs: { ...slugsPage, ...fiches.SLUG },
    synonymes: [...synPage, ...fiches.SYN],
    motsVides: stop ? [...stop] : [],
    nomsGeneriques: [...tousLesNoms].filter((n) => !Object.values(nomsPage).flat().includes(n)),
    photosIntegrees,
  };
}
