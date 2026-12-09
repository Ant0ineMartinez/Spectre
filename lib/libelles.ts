/*
  Libellés affichés, à un seul endroit. Changer un mot ici le change sur tout le site.
*/
import type { ApportRelation, GraviteVigilance, NiveauPreuve, SensVote, TypeInfluence } from "./types";

/*
  Niveaux de preuve, selon claude/decisions-fiches-candidats.md.
  Question ouverte (journal dev, n° 4) : le brief dev nomme le 3e niveau « non recoupé ».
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
  Verdicts des cellules de fact-checking (échelle reprise de Poligraph), regroupés en 3 tons.
  Question ouverte (journal dev, n° 5) : coexistence avec l'échelle à 4 niveaux de « On m'a dit que ».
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
