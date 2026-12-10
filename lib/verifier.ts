/*
  « On m'a dit que » : `verifier(phrase) → Reponse` (claude/decisions-on-m-a-dit-que.md).

  Recherche v1, sans IA, dans les données des fiches. Règles de la section « Recherche v1 » :
   1. toutes les idées de la phrase doivent se trouver dans l'élément (titre ou texte) ;
   2. mots entiers, au singulier ou au pluriel près ;
   3. synonymes : surcharge locale prioritaire sur data/fiches/recherche.ts (« euro » hors du groupe UE ;
      3 bis : groupe « justice » scindé, groupe « allier » ajouté) ;
   4. aucun bonus selon la catégorie : pertinence seule, puis ordre des onglets de la fiche ;
   5. Justice (et points de vigilance de l'Équipe) seulement si la phrase parle de justice ;
   6. jamais de remplissage : 5 résultats au plus, zéro si rien ne correspond ;
   7. phrase qui cite un candidat : sa fiche seule ; Attal et Retailleau, sans fiche, ne sont trouvés
      que par les questions fréquentes (entrée 12) ;
   9. paires « Riposte » exclues tant qu'elles n'ont pas de sources ;
  10. phrase qui cite plusieurs candidats : un élément doit aussi mentionner les autres candidats cités.
  La règle 8 (batterie de tests) est dans scripts/test-verifier.ts : `npm run test:verifier`.

  Statut de la réponse : « verifiee » (question fréquente validée), « elements » ou « rien ».
  Aucune IA au moment de la consultation : l'IA n'intervient qu'à la collecte hebdomadaire.
*/
import { fiches } from "@/data/fiches";
import { recherche } from "@/data/fiches/recherche";
import { candidatsSansFiche } from "@/data/verifier/candidats";
import { questionsFrequentes } from "@/data/verifier/faq";
import { toutesSources } from "@/data/verifier/sources";
import { ORDRE_SECTIONS } from "@/data/fiche";
import { NIVEAUX_REPONSE } from "./libelles";
import { liens } from "./routes";
import type { Candidat, CleSection, NiveauPreuve } from "./types";
import type { QuestionFrequente, Reponse, Resultat, SourceResultat, VerdictSource } from "./types-verifier";

export const NOMBRE_RESULTATS = 5;

/* ── Normalisation ── */

export const normaliser = (s: string) =>
  " " +
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[«»"'’.,:;!?()/…%€]/g, " ")
    .replace(/\s+/g, " ")
    .trim() +
  " ";

const MOTS_VIDES = new Set(recherche.motsVides);
const NOMS_PAR_CANDIDAT = new Map([
  ...fiches.map((c) => [c.slug, c.recherche.noms] as const),
  ...candidatsSansFiche.map((c) => [c.slug, c.noms] as const),
]);
const NOMS = new Set([...[...NOMS_PAR_CANDIDAT.values()].flat(), ...recherche.nomsGeneriques]);

/** Le candidat a-t-il une fiche ? (Attal et Retailleau n'en ont pas.) */
export const aUneFiche = (slug: string) => fiches.some((f) => f.slug === slug);

/** Nom complet d'un candidat, avec ou sans fiche. */
export const nomDuCandidat = (slug: string) =>
  fiches.find((f) => f.slug === slug)?.candidat ?? candidatsSansFiche.find((c) => c.slug === slug)?.nom ?? slug;

/** Autres façons de nommer un candidat dans le texte d'un élément (règle 10). */
const MENTIONS_SUPPLEMENTAIRES: Record<string, string[]> = {
  "le-pen": ["rassemblement national", "front national"],
  melenchon: ["france insoumise"],
};

/* ── Synonymes (règle 3) ── */

/** Mots retirés de tous les groupes de l'artefact Fiches, puis regroupés ici (3 et 3 bis). */
const MOTS_REGROUPES = new Set([
  "euro",
  // Dev, entrée 12 : l'adjectif « européen » ne désigne pas l'UE (« Convention européenne des droits de
  // l'homme ») ; sinon « Lisnard veut sortir de l'UE » trouvait la question sur la CEDH.
  "europeen", "europeenne", "europeens", "europeennes",
  // 3 bis : une infraction ne trouve qu'elle-même
  "rebellion", "perquisition", "diffamation", "injure", "justice", "proces", "tribunal", "juge", "cassation",
  "condamne", "condamnee", "condamnes", "condamnees", "condamnation", "condamnations", "ineligible", "ineligibilite",
  // 3 bis : groupe « allier »
  "allier", "allie", "alliee", "allies", "alliees", "alliance", "alliances", "patriotes",
]);

/** Surcharge locale, prioritaire sur data/fiches/recherche.ts. */
const SYNONYMES_LOCAUX: string[][] = [
  ["condamne", "condamnee", "condamnes", "condamnees", "condamnation", "condamnations"],
  ["ineligible", "ineligibilite"],
  ["allier", "allie", "alliee", "allies", "alliees", "alliance", "alliances"],
];

const SYNONYMES: string[][] = [
  ...SYNONYMES_LOCAUX,
  ...recherche.synonymes.map((g) => g.filter((m) => !MOTS_REGROUPES.has(m))).filter((g) => g.length > 1),
];

/** Formes acceptées d'un mot : lui-même, son pluriel, son singulier (règle 2). */
function formes(mot: string): string[] {
  const f = new Set([mot, `${mot}s`, `${mot}x`]);
  if (mot.length > 3 && /[sx]$/.test(mot)) f.add(mot.slice(0, -1));
  return [...f];
}

/** Une idée de la phrase : le mot et ses synonymes. */
function idee(mot: string): string[] {
  const groupe = SYNONYMES.find((g) => formes(mot).some((f) => g.includes(f)));
  return [...new Set([mot, ...(groupe ?? [])])];
}

/** Le terme (un mot ou une expression) est-il dans le texte, en mots entiers ? */
function present(texte: string, mots: Set<string>, terme: string): boolean {
  if (terme.includes(" ")) return texte.includes(` ${terme} `) || texte.includes(` ${terme}s `);
  return formes(terme).some((f) => mots.has(f));
}

/* ── Analyse de la phrase ── */

/** Mots utiles de la phrase (sans les mots vides). */
export function motsDeLaPhrase(phrase: string): string[] {
  return normaliser(phrase)
    .trim()
    .split(" ")
    .filter((m) => m && !MOTS_VIDES.has(m));
}

/** Slugs des candidats cités dans la phrase (par leurs noms de recherche), avec ou sans fiche. */
export function slugsCites(phrase: string): string[] {
  const mots = motsDeLaPhrase(phrase);
  return [...NOMS_PAR_CANDIDAT].filter(([, noms]) => mots.some((m) => noms.includes(m))).map(([slug]) => slug);
}

/** Candidats cités qui ont une fiche. */
export function candidatsCites(phrase: string): Candidat[] {
  const cites = slugsCites(phrase);
  return fiches.filter((c) => cites.includes(c.slug));
}

/** Les idées de la phrase : chaque mot utile qui n'est pas un nom, avec ses synonymes. */
const ideesDeLaPhrase = (phrase: string) => motsDeLaPhrase(phrase).filter((m) => !NOMS.has(m)).map(idee);

/* Règle 5 : la phrase parle-t-elle de justice ? */
const DECLENCHEURS_JUSTICE = [
  "justice", "affaire", "condamne", "condamnee", "condamnation", "proces", "enquete", "juge", "tribunal",
  "plainte", "ineligible", "ineligibilite", "detournement", "fraude", "corruption", "assistant",
];
const EXPRESSIONS_JUSTICE = ["mis en examen", "mise en examen", "emplois fictifs"];

export function parleDeJustice(phrase: string): boolean {
  const n = normaliser(phrase);
  const mots = new Set(n.split(" "));
  return DECLENCHEURS_JUSTICE.some((d) => present(n, mots, d)) || EXPRESSIONS_JUSTICE.some((e) => n.includes(` ${e} `));
}

/* ── Éléments des fiches ── */

type Element = Omit<Resultat, "score"> & {
  section: CleSection;
  /** Texte indexé mais non affiché. */
  extra?: string;
  /** Texte indexé seulement si la phrase parle de justice (points de vigilance de l'Équipe). */
  extraJustice?: string;
};

type ElementIndexe = Element & { T: string; B: string; BJ: string; TW: Set<string>; BW: Set<string>; BJW: Set<string> };

const plusLong = (textes: string[]) => textes.reduce((a, t) => (t.length > a.length ? t : a), "");

function sourcesDe(cles: string[]): SourceResultat[] {
  return cles.flatMap((cle) => {
    const s = toutesSources[cle];
    return s ? [{ nom: s.titre, nature: s.nature, url: s.url }] : [];
  });
}

/** Les éléments d'une fiche, dans l'ordre des onglets (règle 4). Les paires « Riposte » sont exclues (règle 9). */
function elements(c: Candidat): Element[] {
  const candidat = { slug: c.slug, nom: c.nomAffiche };
  const nomDe = (cle: string) => c.personnes.find((p) => p.cle === cle)?.nom ?? cle;
  const lien = (section: CleSection) => liens.fiche(c.slug, section);
  const parSection: Partial<Record<CleSection, Element[]>> = {
    programme: c.programme.map((m) => ({
      section: "programme",
      genre: "Mesure du programme",
      titre: m.titre,
      texte: m.resume || m.reproche,
      extra: `${m.proposition} ${m.reproche}`,
      niveau: m.niveau,
      sources: sourcesDe(m.sources),
      lien: lien("programme"),
      candidat,
    })),
    affaires: c.justice.map((a) => ({
      section: "affaires",
      genre: "Justice",
      titre: `${nomDe(a.personne)} : ${a.titre}`,
      texte: `${a.statut}. ${plusLong(a.etapes.map((e) => e.texte))}`,
      extra: a.etapes.map((e) => e.texte).join(" "),
      niveau: a.niveau,
      sources: sourcesDe(a.sources),
      lien: lien("affaires"),
      candidat,
    })),
    alliances: c.alliances.map((a) => ({
      section: "alliances",
      genre: "Alliance",
      titre: a.titre,
      texte: a.texte,
      niveau: a.niveau,
      sources: sourcesDe(a.sources),
      lien: lien("alliances"),
      candidat,
    })),
    equipe: c.equipe.map((r) => ({
      section: "equipe",
      genre: "Équipe et relations",
      titre: `${r.nom} : ${r.role}`,
      texte: r.lien,
      extra: r.expert?.texte ?? "",
      extraJustice: r.vigilance.map((v) => `${v.libelle} ${v.texte}`).join(" "),
      sources: sourcesDe(r.sources),
      lien: lien("equipe"),
      candidat,
    })),
    nebuleuse: c.influences.flatMap((g) =>
      g.liens.map((l) => ({
        section: "nebuleuse" as const,
        genre: "Influence",
        titre: l.nom,
        texte: l.texte,
        niveau: l.niveau,
        sources: sourcesDe(l.sources),
        lien: lien("nebuleuse"),
        candidat,
      })),
    ),
    votes: c.votes.map((v) => ({
      section: "votes",
      genre: c.libelles.typeVote ?? "Vote à l’Assemblée",
      titre: v.texte,
      texte: v.lecture,
      extra: `${v.date} ${v.libelle}`,
      niveau: "etabli" as NiveauPreuve, // vote enregistré
      sources: sourcesDe(v.sources),
      lien: lien("votes"),
      candidat,
    })),
    declarations: c.declarations.map((d) => {
      const verdictSource: VerdictSource = { libelle: d.verdict, par: d.verificateur, date: d.date, url: d.url };
      return {
        section: "declarations" as const,
        genre: "Déclaration vérifiée",
        titre: d.citation,
        texte: `${nomDe(d.personne)}, ${d.date}.`,
        niveau: "discute" as NiveauPreuve, // fact-check d'une cellule identifiée
        verdictSource,
        sources: [{ nom: d.verificateur, nature: "Cellule de vérification", url: d.url }],
        lien: lien("declarations"),
        candidat,
      };
    }),
    factchecks: c.factchecks.map((f) => {
      const [s] = sourcesDe(f.sources);
      return {
        section: "factchecks" as const,
        genre: "Intox qui circule",
        titre: f.affirmation,
        texte: f.explication,
        niveau: "discute" as NiveauPreuve, // fact-check d'une cellule identifiée
        verdictSource: s ? { libelle: f.verdict, par: s.nom, date: f.date, url: s.url } : undefined,
        sources: sourcesDe(f.sources),
        lien: lien("factchecks"),
        candidat,
      };
    }),
  };
  return ORDRE_SECTIONS.flatMap((s) => parSection[s] ?? []);
}

let index: Map<string, ElementIndexe[]> | null = null;
function indexer(): Map<string, ElementIndexe[]> {
  if (index) return index;
  const mots = (t: string) => new Set(t.split(" "));
  index = new Map(
    fiches.map((c) => [
      c.slug,
      elements(c).map((e) => {
        const T = normaliser(e.titre);
        const B = normaliser(`${e.texte} ${e.extra ?? ""}`);
        const BJ = normaliser(e.extraJustice ?? "");
        return { ...e, T, B, BJ, TW: mots(T), BW: mots(B), BJW: mots(BJ) };
      }),
    ]),
  );
  return index;
}

/** L'élément mentionne-t-il ce candidat ? (règle 10) */
function mentionne(el: ElementIndexe, slug: string): boolean {
  const noms = [...(NOMS_PAR_CANDIDAT.get(slug) ?? []), ...(MENTIONS_SUPPLEMENTAIRES[slug] ?? [])];
  return noms.some((n) => present(el.T, el.TW, n) || present(el.B, el.BW, n));
}

function chercher(phrase: string, retenus: string[], cites: string[]): Resultat[] {
  const idees = ideesDeLaPhrase(phrase);
  if (!idees.length && cites.length < 2) return [];
  const justice = parleDeJustice(phrase);

  const notes: (Resultat & { rang: number })[] = [];
  let rang = 0;
  for (const slug of retenus) {
    const autres = cites.filter((c) => c !== slug);
    for (const el of indexer().get(slug) ?? []) {
      rang++;
      if (!justice && el.section === "affaires") continue;
      let score = 0;
      let complet = true;
      for (const g of idees) {
        if (g.some((t) => present(el.T, el.TW, t))) score += 3;
        else if (g.some((t) => present(el.B, el.BW, t) || (justice && present(el.BJ, el.BJW, t)))) score += 1;
        else {
          complet = false;
          break;
        }
      }
      if (!complet) continue;
      if (autres.length && !autres.every((a) => mentionne(el, a))) continue;
      if (!idees.length) score = autres.length;
      const { section: _s, extra: _x, extraJustice: _xj, T: _t, B: _b, BJ: _bj, TW: _tw, BW: _bw, BJW: _bjw, ...resultat } = el;
      notes.push({ ...resultat, score, rang });
    }
  }
  return notes
    .sort((a, b) => b.score - a.score || a.rang - b.rang)
    .slice(0, NOMBRE_RESULTATS)
    .map(({ rang: _r, ...r }) => r);
}

/* ── Questions fréquentes ── */

/**
 * Une question ne s'affiche en « verifiee » que validée après l'agent vérificateur indépendant
 * (entrée 12, qui remplace la relecture à deux) : `validee: true` et une vérification publiable.
 */
export const publiable = (q: QuestionFrequente) =>
  q.validee && !!q.verification && q.verification.statut !== "non_publiable";

/** Questions fréquentes auxquelles la phrase correspond, dans l'ordre du fichier. */
export function questionsCorrespondantes(phrase: string): QuestionFrequente[] {
  const idees = ideesDeLaPhrase(phrase);
  if (!idees.length) return [];
  const cites = slugsCites(phrase);
  return questionsFrequentes.filter((q) => {
    if (cites.length && !cites.includes(q.candidat)) return false;
    return q.formulations.some((f) => {
      const n = normaliser(f);
      const mots = new Set(n.split(" "));
      return idees.every((g) => g.some((t) => present(n, mots, t)));
    });
  });
}

export type OptionsVerifier = {
  /** Pour les tests seulement : traite toutes les questions fréquentes comme validées. */
  toutesValidees?: boolean;
};

/** Nom de famille d'un candidat (« Marine Le Pen » → « Le Pen »), pour l'ordre alphabétique. */
function nomDeFamille(slug: string): string {
  const nom = nomDuCandidat(slug);
  return nom.split(" ").slice(1).join(" ") || nom;
}

export function verifier(phrase: string, options: OptionsVerifier = {}): Reponse {
  const cites = slugsCites(phrase);
  const base = { phrase, candidats: cites };

  // Saisie : une phrase qui ne contient qu'un nom de candidat mène à sa fiche (s'il en a une).
  if (!ideesDeLaPhrase(phrase).length && cites.length === 1)
    return aUneFiche(cites[0]) ? { ...base, statut: "rien", resultats: [], fiche: cites[0] } : { ...base, statut: "rien", resultats: [], sansFiche: cites[0] };

  // Règle 7 : seules les fiches des candidats cités qui en ont une sont cherchées.
  const retenus = cites.length ? cites.filter(aUneFiche) : fiches.map((c) => c.slug);
  const resultats = chercher(phrase, retenus, cites);
  const validees = questionsCorrespondantes(phrase).filter((q) => publiable(q) || options.toutesValidees);

  // Phrase sans nom de candidat qui correspond à plusieurs questions : aucun verdict, toutes les
  // questions proposées à égalité, par ordre alphabétique du nom (décision d'Antoine, 9 décembre).
  if (!cites.length && validees.length > 1) {
    const egalite = [...validees].sort((a, b) => nomDeFamille(a.candidat).localeCompare(nomDeFamille(b.candidat), "fr"));
    return { ...base, statut: resultats.length ? "elements" : "rien", autresQuestions: egalite.map((x) => x.id), resultats };
  }

  const [q, ...autres] = validees;
  if (q) {
    return {
      ...base,
      statut: "verifiee",
      question: q.id,
      reformulation: q.reformulation,
      verdict: q.verdict,
      niveau: q.niveau,
      note: q.note,
      origine: q.origine,
      date: q.date,
      autresQuestions: autres.map((a) => a.id),
      resultats,
    };
  }
  return { ...base, statut: resultats.length ? "elements" : "rien", resultats };
}

/**
 * Recherche dans une seule fiche (mêmes règles). Si la phrase parle d'autres candidats et pas de
 * celui-ci, on propose leurs fiches au lieu de chercher.
 */
export function verifierDansFiche(phrase: string, slug: string): { resultats: Resultat[]; autres: Candidat[] } {
  const cites = slugsCites(phrase);
  if (cites.length && !cites.includes(slug)) return { resultats: [], autres: fiches.filter((c) => cites.includes(c.slug)) };
  return { resultats: chercher(phrase, [slug], cites), autres: [] };
}

export const questionParId = (id: string) => questionsFrequentes.find((q) => q.id === id);

/** Étiquette d'un résultat : elle décrit l'élément (son niveau de preuve), jamais la phrase. */
export function etiquetteResultat(r: Resultat): { libelle: string; ton: NiveauPreuve | "neutre" } {
  return r.niveau ? { libelle: NIVEAUX_REPONSE[r.niveau], ton: r.niveau } : { libelle: "", ton: "neutre" };
}

/** Verdict d'origine d'un fact-checker, cité tel quel et attribué (« Plutôt vrai selon AFP Factuel »). */
export const verdictAttribue = (v: VerdictSource) => `${v.libelle} selon ${v.par}`;
