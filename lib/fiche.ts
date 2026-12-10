/*
  Calculs d'une fiche : décomptes des onglets, tuiles du tableau de bord, liste des sources.
  Règles reprises à l'identique de l'artefact Fiches (des décomptes, jamais de notes).
*/
import { ORDRE_SECTIONS } from "@/data/fiche";
import { sourcesDesChiffres } from "./chiffres";
import { sources } from "@/data/fiches/sources";
import { tonVerdict } from "./libelles";
import type { Candidat, CleSection, CleSource } from "./types";

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** Toutes les sources citées par la fiche, sans doublon, dans l'ordre de première citation. */
export function sourcesDeLaFiche(c: Candidat): CleSource[] {
  const cles = [
    ...c.programme,
    ...c.justice,
    ...c.alliances,
    ...c.votesDetailles,
    ...c.votes,
    ...c.factchecks,
    ...c.influences.flatMap((g) => g.liens),
    ...c.equipe,
  ].flatMap((x) => x.sources);
  // Les sources des chiffres (`ann`, `eco`, `eva`) font partie des sources de la fiche (Fiches, entrée 8).
  const chiffres = c.programme.flatMap(sourcesDesChiffres);
  // Sources de « Son programme en bref » (Fiches, entrée 10).
  const enBref = c.synthese?.points.flatMap((p) => p.sources) ?? [];
  return [...new Set([...enBref, ...cles, ...chiffres, ...c.sourcesSupplementaires])].filter((k) => sources[k]);
}

/** Nombre d'éléments de chaque onglet (affiché à côté de son nom). */
export function decomptes(c: Candidat): Record<CleSection, number> {
  return {
    programme: c.programme.length,
    affaires: c.justice.length,
    alliances: c.alliances.length,
    equipe: c.equipe.length,
    nebuleuse: c.influences.reduce((n, g) => n + g.liens.length, 0),
    votes: c.votes.length,
    declarations: c.declarations.length,
    factchecks: c.factchecks.length,
    riposte: c.riposte.length,
    sources: sourcesDeLaFiche(c).length,
  };
}

/** Répartition des déclarations par ton de verdict. */
export function repartitionVerdicts(verdicts: string[]) {
  const n = { vrai: 0, mitige: 0, faux: 0 };
  for (const v of verdicts) {
    const ton = tonVerdict(v);
    if (ton !== "neutre") n[ton]++;
  }
  return n;
}

export type Tuile = {
  section: CleSection;
  titre: string;
  nombre: number;
  unite: string;
  detail: string;
  /** Barre de répartition vrai / mitigé / faux (tuile Déclarations). */
  repartition?: { vrai: number; mitige: number; faux: number };
};

/** Tuiles du tableau de bord, dans l'ordre des onglets. */
export function tuiles(c: Candidat): Tuile[] {
  const rang = (t: Tuile) => ORDRE_SECTIONS.indexOf(t.section);
  return tuilesBrutes(c).sort((a, b) => rang(a) - rang(b));
}

function tuilesBrutes(c: Candidat): Tuile[] {
  const inconstitutionnelles = c.programme.filter((m) => /nconstitutionnelle/.test(m.verdictJuridique ?? "")).length;
  const condamnations = c.justice.filter((a) => /^Condamnation/.test(a.statut));
  const definitives = condamnations.filter((a) => /^Condamnation définitive/.test(a.statut)).length;
  const relaxes = c.justice.filter((a) => /^Relaxe/.test(a.statut)).length;
  const autres = c.justice.length - condamnations.length - relaxes;
  const liens = c.influences.flatMap((g) => g.liens);
  const argent = liens.filter((l) => l.type === "argent").length;
  const allianceFormelles = liens.filter((l) => l.type === "alliance").length;
  const pour = c.votes.filter((v) => v.sens === "pour").length;
  const contre = c.votes.filter((v) => v.sens === "contre").length;
  const repartition = repartitionVerdicts(c.declarations.map((d) => d.verdict));

  return [
    {
      section: "programme",
      titre: "Programme",
      nombre: c.programme.length,
      unite: "mesures contestées",
      detail: inconstitutionnelles
        ? `dont ${inconstitutionnelles} jugées inconstitutionnelles en l’état`
        : `dont ${c.programme.filter((m) => m.verdictJuridique).length} soulevant une difficulté juridique`,
    },
    {
      section: "affaires",
      titre: "Justice",
      nombre: c.justice.length,
      unite: "procédures et affaires",
      detail: `${
        condamnations.length
          ? `${pluriel(condamnations.length, "condamnation")} (dont ${pluriel(definitives, "définitive")})`
          : "Aucune condamnation"
      }${relaxes ? `, ${pluriel(relaxes, "relaxe")}` : ""}${autres ? `, ${autres} autres : ${c.libelles.tuileJustice}` : ""}`,
    },
    {
      section: "nebuleuse",
      titre: "Influences",
      nombre: liens.length,
      unite: c.libelles.tuileEquipe,
      detail: `${pluriel(argent, "lié")} à l’argent, ${pluriel(allianceFormelles, "alliance")} formelle${allianceFormelles > 1 ? "s" : ""}`,
    },
    {
      section: "votes",
      titre: "Votes",
      nombre: c.votes.length,
      unite: c.libelles.tuileVotes ?? "votes clés à l’Assemblée",
      detail: `${pour} pour, ${contre} contre${c.votes.length - pour - contre ? `, ${c.votes.length - pour - contre} divisés ou abstention` : ""}`,
    },
    {
      section: "declarations",
      titre: "Déclarations",
      nombre: c.declarations.length,
      unite: "déclarations vérifiées",
      detail: `${repartition.faux} fausses ou plutôt fausses, ${repartition.mitige} nuancées, ${repartition.vrai} vraies ou plutôt vraies`,
      repartition,
    },
    {
      section: "alliances",
      titre: "Alliances",
      nombre: c.alliances.length,
      unite: c.libelles.tuileAlliances,
      detail: `${c.alliances.filter((a) => a.niveau === "etabli").length} établis, ${c.alliances.filter((a) => a.niveau !== "etabli").length} discutés`,
    },
    {
      section: "equipe",
      titre: "Équipe",
      nombre: c.equipe.length,
      unite: "relations clés",
      detail: `${c.equipe.filter((r) => r.vigilance.some((v) => v.gravite === "condamnation")).length} avec une condamnation, ${c.equipe.filter((r) => r.vigilance.some((v) => v.gravite === "procedure")).length} visées par une procédure en cours`,
    },
    {
      section: "factchecks",
      titre: "Fact-checks",
      nombre: c.factchecks.length,
      unite: c.libelles.tuileFactchecks,
      detail: c.libelles.sousTitreFactchecks,
    },
  ];
}

/** « 2026-12-09 » → « 9 décembre 2026 ». */
export function dateLongue(iso: string): string {
  const [a, m, j] = iso.split("-").map(Number);
  const mois = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  return `${j} ${mois[m - 1]} ${a}`;
}
