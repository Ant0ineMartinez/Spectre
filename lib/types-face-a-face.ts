/*
  Modèle de données du Face-à-face (claude/decisions-face-a-face.md, entrées 2, 3, 5 et 9).
  Coût : {ann?, annNote?, eco?, ecoNote?, eva[]} ; dit / fait : {ecart?, actes, actesSrc} ;
  lecture de presse : {média, bord, date, lien, résumé}.
*/
import type { CleSource } from "./types";

/** Une évaluation indépendante d'un coût. */
export type Evaluation = { v: number; auteur: string; date: string; source: CleSource };

/** Une lecture de presse (contexte seulement, jamais un écart). */
export type LecturePresse = { media: string; bord: string; date: string; lien: string; resume: string };

/** Ce que la fiche dit d'un candidat sur un point. */
export type CasePoint = {
  /** Proposition, reprise de la fiche. */
  prop: string;
  /** Mention affichée sous la proposition (source et date). */
  src: string;
  sources: CleSource[];
  /** Coût annoncé par le candidat, en Md€ par an. */
  ann?: number;
  annNote?: string;
  annSources?: CleSource[];
  /** Économie annoncée (mesure qui réduit la dépense) : affichée en texte, hors de l'échelle. */
  eco?: number;
  ecoNote?: string;
  ecoSources?: CleSource[];
  /** Évaluations indépendantes du coût. */
  eva: Evaluation[];
  /** Mention à la place du coût quand rien n'est chiffré (sinon libellé neutre daté). */
  nonChiffre?: string;
  /** Verdict juridique de la fiche, ou mention de son absence. */
  jur: string;
  /** Écart dit / fait : seulement sur acte documenté par une source primaire. */
  ecart?: string;
  /** Actes connus rappelés sous « Aucun écart relevé ». */
  actes: string;
  actesSrc: string;
  actesSources: CleSource[];
  presse?: LecturePresse[];
  /** Date de dernière vérification (JJ/MM). */
  verifie: string;
};

export type PointTheme = {
  id: string;
  titre: string;
  unite: string;
  /** Vrai tant que les points ne viennent pas de la conversation Thèmes. */
  provisoire: boolean;
  /** Par slug de fiche ; un candidat absent n'a pas de position connue. */
  cases: Record<string, CasePoint>;
};

export type ThemeFaceAFace = { id: string; libelle: string; points: PointTheme[] };
