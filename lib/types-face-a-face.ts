/*
  Modèle de données du Face-à-face (claude/decisions-face-a-face.md, entrées 2, 3, 5 et 9).
  Construit à partir des fiches (Fiches, entrées 8 et 9) par lib/face-a-face.ts : rien n'est recopié à la main.
*/
import type { CleSource } from "./types";

/** Coût ou économie annoncés par le candidat, pour le programme comparé. */
export type ChiffreFaceAFace = {
  valeur: number;
  unite: string;
  /** Portée, auteur et date (« coût brut en 2032 · Rassemblement national, 17 nov. 2026 »). */
  note: string;
  sources: CleSource[];
};

/** Une évaluation indépendante du programme comparé. */
export type Evaluation = { v: number; auteur: string; date: string; source: CleSource };

/** Une lecture de presse (contexte seulement, jamais un écart). */
export type LecturePresse = { media: string; bord: string; date: string; lien: string; resume: string };

/** Ce que la fiche dit d'un candidat sur un point. */
export type CasePoint = {
  /** Identifiant de la mesure dans la fiche (« rn-retraites »). */
  mesure: string;
  titre: string;
  resume: string;
  /** Lien vers l'onglet Programme de la fiche. */
  lien: string;
  nombreSources: number;
  ann?: ChiffreFaceAFace;
  /** Économie annoncée : affichée en texte, hors de l'échelle des coûts. */
  eco?: ChiffreFaceAFace;
  /** Évaluations du même programme que le chiffre annoncé (jamais d'un autre programme). */
  eva: Evaluation[];
  /** Programmes plus anciens évalués dans la fiche (« 2022 », « 2024 ») : renvoi à la fiche, sans comparaison. */
  autresProgrammes: string[];
  /** Verdict juridique de la fiche, ou mention de son absence. */
  jur: string;
  /** Écart dit / fait : seulement sur un vote qui contredit directement la mesure. */
  ecart?: { texte: string; sources: CleSource[] };
  /** Actes rappelés sous « Aucun écart relevé ». */
  actes: { libelle?: string; lignes: string[]; sources: CleSource[]; vide?: string; lien: string };
  presse?: LecturePresse[];
  /** Date de dernière vérification (JJ/MM). */
  verifie: string;
};

export type PointTheme = {
  id: string;
  titre: string;
  /** Précision sous le titre (ex. sujets différents d'un candidat à l'autre). */
  precision?: string;
  /** Vrai tant que les points ne viennent pas de la conversation Thèmes. */
  provisoire: boolean;
  /** Par slug de fiche ; un candidat absent n'a pas de position connue. */
  cases: Record<string, CasePoint>;
};

export type ThemeFaceAFace = { id: string; libelle: string; points: PointTheme[] };
