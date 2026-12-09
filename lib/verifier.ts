/*
  « On m'a dit que » : interface unique `verifier(phrase) → résultats[]`.

  v1 : recherche par mots-clés, reprise telle quelle de l'artefact Fiches (index, synonymes,
  mots vides, noms de candidats, même barème de score). Une seule différence : l'artefact
  cherche dans une fiche à la fois ; ici on cherche dans toutes, et si la phrase cite un ou
  plusieurs candidats, seules leurs fiches sont retenues.

  v2 : une IA pourra remplacer le corps de `verifier` sans toucher aux écrans.
  Format des résultats : provisoire, il sera fixé par la conversation On m'a dit que.
*/
import { fiches } from "@/data/fiches";
import { recherche } from "@/data/fiches/recherche";
import { liens } from "./routes";
import { APPORTS_RELATION, NIVEAUX_PREUVE, tonVerdict, type TonVerdict } from "./libelles";
import type { Candidat, NiveauPreuve } from "./types";

/** Couleur d'un résultat : un ton de verdict, ou un niveau de preuve. */
export type TonResultat = TonVerdict | NiveauPreuve;

export type ResultatVerification = {
  /** Nature de l'élément trouvé (« Mesure du programme », « Déclaration vérifiée »…). */
  genre: string;
  /** Verdict, statut ou niveau de preuve de l'élément. */
  etiquette: string;
  ton: TonResultat;
  titre: string;
  texte: string;
  candidat: { slug: string; nom: string };
  /** Lien vers la section de la fiche. */
  lien: string;
  score: number;
};

type Element = Omit<ResultatVerification, "score"> & {
  /** Texte complémentaire indexé mais non affiché. */
  extra?: string;
  /** Bonus de l'artefact pour les éléments vérifiés (f). */
  bonus?: number;
};

type ElementIndexe = Element & { T: string; B: string; TW: Set<string>; BW: Set<string> };

const lienFiche = (c: Candidat, section: string) => liens.fiche(c.slug, section);
const niveau = (n: NiveauPreuve) => NIVEAUX_PREUVE[n].libelle;
const plusLong = (textes: string[]) => textes.reduce((a, t) => (t.length > a.length ? t : a), "");

/** Les éléments d'une fiche, dans le même ordre et avec les mêmes champs que l'index de l'artefact. */
function elements(c: Candidat): Element[] {
  const candidat = { slug: c.slug, nom: c.nomAffiche };
  const nomDe = (cle: string) => c.personnes.find((p) => p.cle === cle)?.nom ?? cle;
  return [
    ...c.declarations.map((d) => ({
      genre: "Déclaration vérifiée",
      titre: d.citation,
      etiquette: d.verdict,
      ton: tonVerdict(d.verdict),
      texte: `${nomDe(d.personne)}, ${d.date}. Vérifié par ${d.verificateur}.`,
      lien: lienFiche(c, "declarations"),
      candidat,
      bonus: 1,
    })),
    ...c.factchecks.map((f) => ({
      genre: "Intox qui circule",
      titre: f.affirmation,
      etiquette: f.verdict,
      ton: "faux" as const,
      texte: f.explication,
      lien: lienFiche(c, "factchecks"),
      candidat,
      bonus: 1,
    })),
    ...c.programme.map((m) => ({
      genre: "Mesure du programme",
      titre: m.titre,
      etiquette: m.verdictJuridique ?? niveau(m.niveau),
      ton: m.verdictJuridique ? ("neutre" as const) : m.niveau,
      texte: m.resume || m.reproche,
      extra: `${m.proposition} ${m.reproche}`,
      lien: lienFiche(c, "programme"),
      candidat,
    })),
    ...c.justice.map((a) => ({
      genre: "Justice",
      titre: `${nomDe(a.personne)} : ${a.titre}`,
      etiquette: a.statut,
      ton: "neutre" as const,
      texte: plusLong(a.etapes.map((e) => e.texte)),
      extra: a.etapes.map((e) => e.texte).join(" "),
      lien: lienFiche(c, "affaires"),
      candidat,
      bonus: 1.5,
    })),
    ...c.alliances.map((a) => ({
      genre: "Alliance",
      titre: a.titre,
      etiquette: niveau(a.niveau),
      ton: a.niveau,
      texte: a.texte,
      lien: lienFiche(c, "alliances"),
      candidat,
    })),
    ...c.equipe.map((r) => ({
      genre: "Équipe et relations",
      titre: `${r.nom} : ${r.role}`,
      etiquette: APPORTS_RELATION[r.apport],
      ton: "neutre" as const,
      texte: r.lien,
      extra: `${r.vigilance.map((v) => `${v.libelle} ${v.texte}`).join(" ")} ${r.expert?.texte ?? ""}`,
      lien: lienFiche(c, "equipe"),
      candidat,
    })),
    ...c.influences.flatMap((g) =>
      g.liens.map((l) => ({
        genre: "Influence",
        titre: l.nom,
        etiquette: niveau(l.niveau),
        ton: l.niveau,
        texte: l.texte,
        lien: lienFiche(c, "nebuleuse"),
        candidat,
      })),
    ),
    ...c.votes.map((v) => ({
      genre: c.libelles.typeVote ?? "Vote à l’Assemblée",
      titre: v.texte,
      etiquette: v.libelle,
      ton: "neutre" as const,
      texte: v.lecture,
      extra: v.date,
      lien: lienFiche(c, "votes"),
      candidat,
    })),
    ...c.riposte.map((r) => ({
      genre: "Argument et réponse",
      titre: r.argument,
      etiquette: "Réponse",
      ton: "neutre" as const,
      texte: r.reponse,
      lien: lienFiche(c, "riposte"),
      candidat,
    })),
  ];
}

/* ── Normalisation et index (identiques à l'artefact Fiches) ── */

export const normaliser = (s: string) =>
  " " +
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[«»"'’.,:;!?()/…]/g, " ")
    .replace(/\s+/g, " ")
    .trim() +
  " ";

const MOTS_VIDES = new Set(recherche.motsVides);
const NOMS_PAR_CANDIDAT = new Map(fiches.map((c) => [c.slug, c.recherche.noms]));
const NOMS = new Set([...fiches.flatMap((c) => c.recherche.noms), ...recherche.nomsGeneriques]);

let index: Map<string, ElementIndexe[]> | null = null;
function indexer(): Map<string, ElementIndexe[]> {
  if (index) return index;
  index = new Map(
    fiches.map((c) => [
      c.slug,
      elements(c).map((e) => {
        const T = normaliser(e.titre + (e.genre === "Justice" ? ` ${e.etiquette}` : ""));
        const B = normaliser(`${e.texte} ${e.extra ?? ""} ${e.genre}`);
        return { ...e, T, B, TW: new Set(T.split(" ")), BW: new Set(B.split(" ")) };
      }),
    ]),
  );
  return index;
}

const contient = (mots: Set<string>, texte: string, terme: string) =>
  terme.includes(" ") ? texte.includes(" " + terme) : terme.length <= 3 ? mots.has(terme) : texte.includes(terme);

const elargir = (mot: string) => {
  const racine = mot.length > 5 ? mot.replace(/(es|s)$/, "") : mot;
  const groupe = recherche.synonymes.find((g) => g.includes(mot) || g.includes(racine));
  return [...new Set([mot, racine, ...(groupe ?? [])])];
};

/** Mots utiles de la phrase (sans les mots vides). Vide si la phrase ne contient rien d'exploitable. */
export function motsDeLaPhrase(phrase: string): string[] {
  return normaliser(phrase)
    .trim()
    .split(" ")
    .filter((m) => m && !MOTS_VIDES.has(m));
}

/** Candidats cités dans la phrase (par leurs noms de recherche). */
export function candidatsCites(phrase: string): Candidat[] {
  const mots = motsDeLaPhrase(phrase);
  return fiches.filter((c) => mots.some((m) => NOMS_PAR_CANDIDAT.get(c.slug)?.includes(m)));
}

export const NOMBRE_RESULTATS = 5;

export function verifier(phrase: string): ResultatVerification[] {
  const cites = candidatsCites(phrase).map((c) => c.slug);
  return chercher(phrase, cites.length ? cites : fiches.map((c) => c.slug));
}

/**
 * Recherche dans une seule fiche, comme dans l'artefact Fiches : si la phrase parle d'autres
 * candidats et pas de celui-ci, on propose leurs fiches au lieu de chercher.
 */
export function verifierDansFiche(phrase: string, slug: string): { resultats: ResultatVerification[]; autres: Candidat[] } {
  const cites = candidatsCites(phrase);
  if (cites.length && !cites.some((c) => c.slug === slug)) return { resultats: [], autres: cites };
  return { resultats: chercher(phrase, [slug]), autres: [] };
}

function chercher(phrase: string, candidatsRetenus: string[]): ResultatVerification[] {
  const mots = motsDeLaPhrase(phrase);
  if (!mots.length) return [];
  const coeur = mots.filter((m) => !NOMS.has(m));
  const noms = mots.filter((m) => NOMS.has(m));
  const groupes = coeur.map(elargir);

  const notes: ResultatVerification[] = [];
  for (const slug of candidatsRetenus) {
    for (const el of indexer().get(slug) ?? []) {
      let score = 0;
      let trouves = 0;
      for (const g of groupes) {
        if (g.some((t) => contient(el.TW, el.T, t))) {
          score += 3;
          trouves++;
        } else if (g.some((t) => contient(el.BW, el.B, t))) {
          score += 1;
          trouves++;
        }
      }
      for (const n of noms) if (contient(el.TW, el.T, n) || contient(el.BW, el.B, n)) score += 0.3;
      if (groupes.length) {
        if (!trouves) continue;
        score += (trouves / groupes.length) * 2 + (el.bonus ? 0.4 * el.bonus : 0);
      }
      if (score > 0) {
        const { T: _t, B: _b, TW: _tw, BW: _bw, extra: _x, bonus: _o, ...resultat } = el;
        notes.push({ ...resultat, score });
      }
    }
  }
  return notes.sort((a, b) => b.score - a.score).slice(0, NOMBRE_RESULTATS);
}
