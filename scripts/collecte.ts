/*
  Collecte hebdomadaire de « On m'a dit que » (claude/decisions-on-m-a-dit-que.md, entrée 10,
  section « Collecte hebdomadaire »). Lancée dans une session Claude, JAMAIS par le site.

  Ce script fait les étapes mécaniques 1 à 3 pour Google Fact Check Claim Search :
    1. récupérer (une requête par nom de candidat, langue fr) ;
    2. normaliser (affirmation, verdict d'origine, cellule, date, lien, personnes mentionnées) ;
    3. dédoublonner (même lien = même entrée ; même affirmation = une entrée, plusieurs verdicts).
  Il écrit data/verifier/base.json. Il ne stocke jamais le texte des articles.

  Étapes faites dans la session, hors de ce script :
    - Poligraph (fact-checks, votes, affaires) : par son serveur MCP ou son API publique ; licence des
      données à vérifier avant intégration (À trancher du doc) ;
    - 4. rattacher chaque entrée au candidat visé (Claude propose, les relecteurs valident : champ `candidat`) ;
    - 5. rédiger ou mettre à jour les réponses de data/verifier/faq.ts ;
    - 6. relecture à deux, puis `validee: true` ;
    - 7. `npm run test:verifier`, reconstruction et republication, note dans claude/journal-dev.md.

  Usage : GOOGLE_FACTCHECK_API_KEY=… npm run collecte
  La clé API Google Fact Check est à créer (console Google Cloud, API « Fact Check Tools »).
*/
import { readFileSync, writeFileSync } from "node:fs";
import { fiches } from "@/data/fiches";

const FICHIER = "data/verifier/base.json";
const API = "https://factchecktools.googleapis.com/v1alpha1/claims:search";

type Verdict = { libelle: string; par: string; date: string; url: string };
type Entree = {
  affirmation: string;
  verdicts: Verdict[];
  date: string;
  /** Personne qui a parlé, si connue. */
  auteur?: string;
  /** Noms de candidats mentionnés dans l'affirmation. */
  personnes: string[];
  /** Candidat visé (slug) : proposé par Claude, validé par les relecteurs. Vide tant que non rattaché. */
  candidat: string | null;
  origine: "google-fact-check" | "poligraph";
  collecteLe: string;
};
type Base = { miseAJour: string | null; entrees: Entree[] };

type ReponseApi = {
  claims?: {
    text?: string;
    claimant?: string;
    claimDate?: string;
    claimReview?: { publisher?: { name?: string }; url?: string; textualRating?: string; reviewDate?: string }[];
  }[];
  nextPageToken?: string;
};

const cle = process.env.GOOGLE_FACTCHECK_API_KEY;
if (!cle) {
  console.error("Clé absente : définir GOOGLE_FACTCHECK_API_KEY (voir l'en-tête du script).");
  process.exit(1);
}

const aujourdHui = new Date().toISOString().slice(0, 10);
const base: Base = JSON.parse(readFileSync(FICHIER, "utf8"));
const normaliser = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\W+/g, " ").trim();

/** Requêtes : le nom usuel de chaque candidat qui a une fiche. */
const requetes = fiches.map((f) => f.candidat);
const nomsRecherche = fiches.flatMap((f) => [f.candidat, ...f.recherche.noms]);

async function chercher(requete: string): Promise<Entree[]> {
  const entrees: Entree[] = [];
  let page: string | undefined;
  do {
    const url = new URL(API);
    url.searchParams.set("query", requete);
    url.searchParams.set("languageCode", "fr");
    url.searchParams.set("pageSize", "50");
    url.searchParams.set("key", cle!);
    if (page) url.searchParams.set("pageToken", page);
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${requete} : HTTP ${r.status}`);
    const d = (await r.json()) as ReponseApi;
    for (const c of d.claims ?? []) {
      if (!c.text) continue;
      const verdicts = (c.claimReview ?? [])
        .filter((v) => v.url && v.textualRating)
        .map((v) => ({ libelle: v.textualRating!, par: v.publisher?.name ?? "", date: (v.reviewDate ?? "").slice(0, 10), url: v.url! }));
      if (!verdicts.length) continue;
      const texte = normaliser(c.text);
      entrees.push({
        affirmation: c.text,
        verdicts,
        date: (c.claimDate ?? verdicts[0].date).slice(0, 10),
        auteur: c.claimant,
        personnes: [...new Set(nomsRecherche.filter((n) => ` ${texte} `.includes(` ${normaliser(n)} `)))],
        candidat: null,
        origine: "google-fact-check",
        collecteLe: aujourdHui,
      });
    }
    page = d.nextPageToken;
  } while (page);
  return entrees;
}

/** Dédoublonnage : même affirmation (normalisée) = une entrée ; ses verdicts sont fusionnés par lien. */
function fusionner(existantes: Entree[], nouvelles: Entree[]): { entrees: Entree[]; ajoutees: number } {
  const parTexte = new Map(existantes.map((e) => [normaliser(e.affirmation), e]));
  let ajoutees = 0;
  for (const n of nouvelles) {
    const k = normaliser(n.affirmation);
    const e = parTexte.get(k);
    if (!e) {
      parTexte.set(k, n);
      ajoutees++;
      continue;
    }
    for (const v of n.verdicts) if (!e.verdicts.some((x) => x.url === v.url)) e.verdicts.push(v);
  }
  return { entrees: [...parTexte.values()], ajoutees };
}

const nouvelles = (await Promise.all(requetes.map(chercher))).flat();
const { entrees, ajoutees } = fusionner(base.entrees, nouvelles);
writeFileSync(FICHIER, JSON.stringify({ miseAJour: aujourdHui, entrees }, null, 2) + "\n");
console.log(`${nouvelles.length} affirmations récupérées, ${ajoutees} nouvelles. ${entrees.length} au total dans ${FICHIER}.`);
console.log(`À rattacher (champ candidat vide) : ${entrees.filter((e) => !e.candidat).length}.`);
