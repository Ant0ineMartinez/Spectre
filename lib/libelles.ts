/*
  Libellés affichés, à un seul endroit. Changer un mot ici le change sur tout le site.
*/
import type { ApportRelation, GraviteVigilance, NiveauPreuve, SensVote, TypeInfluence } from "./types";

/*
  Niveaux de preuve, selon claude/decisions-fiches-candidats.md, confirmés par
  claude/decisions-on-m-a-dit-que.md (entrée 1) : Établi / Discuté / Accusation.
*/
export const NIVEAUX_PREUVE: Record<NiveauPreuve, { libelle: string; definition: string }> = {
  etabli: { libelle: "Établi", definition: "Décision de justice, document officiel." },
  discute: { libelle: "Discuté", definition: "Chiffrage, rapport, presse recoupée." },
  accusation: { libelle: "Accusation", definition: "Un seul média, contestée." },
};

export const TYPES_INFLUENCE: Record<TypeInfluence, string> = {
  alliance: "Alliance formelle",
  argent: "Argent",
  idees: "Idées, médias",
  distance: "Distance revendiquée",
};

export const APPORTS_RELATION: Record<ApportRelation, string> = {
  electorat: "Électorat",
  argent: "Argent et prestataires",
  idees: "Idées et réseaux",
  international: "International",
  appareil: "Appareil et campagne",
};

export const CERCLES: Record<1 | 2 | 3, { titre: string; court: string }> = {
  1: { titre: "Premier cercle : équipe de campagne et futur gouvernement", court: "Premier cercle" },
  2: { titre: "Élus et cadres", court: "Élus et cadres" },
  3: { titre: "Réseaux, prestataires et soutiens", court: "Réseaux et soutiens" },
};

/** Ordre de gravité des points de vigilance, du plus grave au moins grave. */
export const ORDRE_GRAVITE: GraviteVigilance[] = ["condamnation", "procedure", "plainte", "sans-suite"];

export const SENS_VOTE: Record<SensVote, string> = { pour: "Pour", contre: "Contre", divise: "Divisé" };

/*
  Verdicts des cellules de fact-checking (échelle Poligraph), regroupés en 3 tons pour les fiches.
  Dans « On m'a dit que », ces verdicts s'affichent tels quels en pastille neutre (entrée 1).
*/
export type TonVerdict = "vrai" | "mitige" | "faux" | "neutre";

export const TONS_VERDICT: Record<string, TonVerdict> = {
  Vrai: "vrai",
  "Plutôt vrai": "vrai",
  "À moitié vrai": "mitige",
  Trompeur: "mitige",
  "À nuancer": "mitige",
  "Plutôt faux": "faux",
  Faux: "faux",
};

export const tonVerdict = (verdict: string): TonVerdict => TONS_VERDICT[verdict] ?? "neutre";

/* ── « On m'a dit que » (claude/decisions-on-m-a-dit-que.md) ── */

/** Niveau de preuve d'une réponse : les 3 des fiches, plus « Sources insuffisantes » (entrée 1). */
export type NiveauReponse = NiveauPreuve | "sources_insuffisantes";

export const NIVEAUX_REPONSE: Record<NiveauReponse, string> = {
  etabli: NIVEAUX_PREUVE.etabli.libelle,
  discute: NIVEAUX_PREUVE.discute.libelle,
  accusation: NIVEAUX_PREUVE.accusation.libelle,
  sources_insuffisantes: "Sources insuffisantes",
};

/** Verdict du site : 4 niveaux, affichés seulement sur les questions fréquentes validées. */
export type VerdictSite = "vrai" | "trompeur" | "faux" | "non_concluant";

export const VERDICTS_SITE: Record<VerdictSite, string> = {
  vrai: "Vrai",
  trompeur: "Trompeur",
  faux: "Faux",
  non_concluant: "Non concluant",
};

/** Table de passage : verdict d'un fact-checker → verdict du site (publique, sert au calcul seulement). */
export const PASSAGE_VERDICTS: Record<string, VerdictSite> = {
  Vrai: "vrai",
  "Plutôt vrai": "vrai",
  "À moitié vrai": "trompeur",
  Trompeur: "trompeur",
  "Hors contexte": "trompeur",
  "À nuancer": "trompeur",
  "Plutôt faux": "faux",
  Faux: "faux",
  Invérifiable: "non_concluant",
};

/** Origine d'une réponse vérifiée (entrée 12 : « ia_relue » devient « ia_verifiee »). */
export type OrigineReponse = "equipe" | "ia_verifiee";

export const ORIGINES_REPONSE: Record<OrigineReponse, string> = {
  equipe: "Validée par l’équipe",
  ia_verifiee: "Rédigée et vérifiée par IA · corrigée sur signalement",
};
