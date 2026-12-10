/*
  Modèle de données de « On m'a dit que » (claude/decisions-on-m-a-dit-que.md, « Modèle de données »).
*/
import type { NiveauPreuve } from "./types";
import type { NiveauReponse, OrigineReponse, VerdictSite } from "./libelles";

/** Verdict d'origine d'une cellule de fact-checking, cité tel quel. */
export type VerdictSource = { libelle: string; par: string; date: string; url: string };

export type SourceResultat = { nom: string; nature: string; url: string; date?: string };

export type Resultat = {
  /** Nature de l'élément (« Mesure du programme »…). */
  genre: string;
  titre: string;
  texte: string;
  candidat: { slug: string; nom: string };
  /** Section de la fiche. */
  lien: string;
  niveau?: NiveauPreuve;
  verdictSource?: VerdictSource;
  sources: SourceResultat[];
  /** Interne, jamais affiché. */
  score: number;
};

export type Statut = "verifiee" | "elements" | "rien";

export type Reponse = {
  statut: Statut;
  phrase: string;
  /** Slugs des candidats cités. */
  candidats: string[];
  // statut « verifiee » seulement :
  question?: string;
  reformulation?: string;
  verdict?: VerdictSite;
  niveau?: NiveauReponse;
  note?: string;
  origine?: OrigineReponse;
  date?: string;
  /** Ids proposés en « Vous cherchez peut-être : ». */
  autresQuestions?: string[];
  /** Vide si statut « rien ». */
  resultats: Resultat[];
  /** Slug de la fiche quand la phrase ne contient qu'un nom de candidat (saisie : elle mène à sa fiche). */
  fiche?: string;
  /** Slug d'un candidat sans fiche quand la phrase ne contient que son nom (Attal, Retailleau). */
  sansFiche?: string;
};

export type QuestionFrequente = {
  /** « LP-1 », « JLM-2 »… */
  id: string;
  /** Slug du candidat (dont « attal » et « retailleau », sans fiche). */
  candidat: string;
  /** Thème de la grille à 15 thèmes (entrée 12) ; « exemple » : ancien brouillon de l'Annexe A, à reclasser. */
  theme:
    | "retraites" | "impots" | "pouvoir-achat" | "immigration" | "securite" | "europe" | "defense" | "energie"
    | "sante" | "education" | "institutions" | "justice" | "alliances" | "intox" | "exemple";
  formulations: string[];
  reformulation: string;
  verdict: VerdictSite;
  niveau: NiveauReponse;
  note: string;
  /** [n] = sources[n-1]. */
  reponse: { texte: string; sources: number[] }[];
  /** Clés de data/fiches/sources.ts ou de data/verifier/sources.ts. */
  sources: string[];
  verdictsSources?: VerdictSource[];
  origine: OrigineReponse;
  /** Affichée en « verifiee » seulement si true, après l'agent vérificateur indépendant (entrée 12). */
  validee: boolean;
  verification?: { date: string; statut: "publiable" | "publiable_apres_correction" | "non_publiable" };
  /** Date de la dernière mise à jour. */
  date: string;
};
