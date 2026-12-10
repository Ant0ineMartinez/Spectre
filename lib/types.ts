/*
  Modèle de données du site. Les fichiers de data/ respectent ces types : TypeScript refuse
  de compiler si une donnée manque ou change de forme.
  Les libellés affichés (« Établi », « Alliance formelle »…) sont dans lib/libelles.ts.
*/

/** Clé d'une source dans data/fiches/sources.ts. */
export type CleSource = string;

export type Source = {
  titre: string;
  url: string;
  /** Nature ou ligne éditoriale du média (ex. « Chaîne parlementaire publique »). */
  nature: string;
};

export type Lien = { titre: string; url: string; nature?: string };

/** Niveau de preuve d'un fait. Libellés et définitions : lib/libelles.ts. */
export type NiveauPreuve = "etabli" | "discute" | "accusation";

/* ── Fiches candidats ─────────────────────────────────────── */

/** Programme auquel se rapporte un chiffre (Fiches, entrée 8). */
export type ProgrammeChiffre = "2022" | "2024" | "2027";

/** Coût ou économie annoncés par le candidat (`ann`, `eco` des Fiches). */
export type ChiffreAnnonce = {
  valeur: number;
  approx?: boolean;
  /** Unité telle que donnée par la fiche (« Md€ », « Md€ par an »). */
  unite: string;
  /** Ce que couvre le chiffre (« coût brut en 2032 »). */
  portee: string;
  auteur: string;
  date: string;
  dateApprox?: boolean;
  programme: ProgrammeChiffre;
  sources: CleSource[];
};

/** Évaluation indépendante d'une mesure (`eva` des Fiches). */
export type EvaluationChiffree = {
  valeur: number;
  approx?: boolean;
  min?: number;
  max?: number;
  unite: string;
  portee: string;
  /** Clé de data/fiches/evaluateurs.ts. */
  evaluateur: string;
  date: string;
  programme: ProgrammeChiffre;
  sources: CleSource[];
};

/** Bloc « Son programme en bref » (`synthese` des Fiches) : jamais indexé par « On m'a dit que ». */
export type Synthese = {
  intro: string;
  verifie: string;
  points: { theme: string; titre: string; texte: string; sources: CleSource[]; mesure?: string }[];
};

/** Évaluateur de la table fixe des Fiches. */
export type Evaluateur = { nom: string; court: string; nature: string; orientation: string; detail: string; sources: CleSource[] };

export type Mesure = {
  /** Identifiant stable (« rn-retraites »). */
  id: string;
  /** Clé de data/fiches/themes.ts. */
  theme: string;
  titre: string;
  niveau: NiveauPreuve;
  /** Chiffre en texte libre, pour les mesures pas encore structurées (`f`). */
  chiffre?: string;
  coutAnnonce?: ChiffreAnnonce;
  economieAnnoncee?: ChiffreAnnonce;
  evaluations?: EvaluationChiffree[];
  /** Date de dernière vérification des chiffres ; avec `evaluations: []`, « vérifiée, non chiffrée ». */
  verifie?: string;
  resume: string;
  proposition: string;
  reproche: string;
  verdictJuridique?: string;
  contexte?: string;
  pointDeVue?: { auteur: string; texte: string; nuance?: string };
  /** Bloc « Impact économique » (`analyse` des Fiches, ex-`eco`). */
  impactEconomique?: { retombees: string; viable: { verdict: string; texte: string }; souhaitable: string };
  consensus?: string[];
  discute?: string[];
  sources: CleSource[];
};

export type EtapeAffaire = { date: string; texte: string };

export type Affaire = {
  /** Clé de la personne concernée (voir Candidat.personnes). */
  personne: string;
  titre: string;
  niveau: NiveauPreuve;
  statut: string;
  etapes: EtapeAffaire[];
  sources: CleSource[];
};

export type Alliance = {
  titre: string;
  niveau: NiveauPreuve;
  chiffre?: string;
  texte: string;
  consensus?: string[];
  discute?: string[];
  sources: CleSource[];
};

/** Vote présenté en carte détaillée. */
export type VoteDetaille = {
  titre: string;
  niveau: NiveauPreuve;
  contexte: string;
  position: string;
  texte: string;
  consensus?: string[];
  discute?: string[];
  sources: CleSource[];
};

export type SensVote = "pour" | "contre" | "divise";

/** Ligne du tableau des votes. */
export type Vote = {
  /** Clé de data/fiches/themes.ts. */
  theme: string;
  /** Contradiction directe avec une mesure (rare : aucune au 10 décembre 2026). */
  ecart?: { mesure: string; texte: string };
  date: string;
  texte: string;
  sens: SensVote;
  libelle: string;
  detail: string;
  lecture: string;
  sources: CleSource[];
};

/** Intox qui circule, vérifiée par une cellule de fact-checking. */
export type FactCheck = {
  affirmation: string;
  verdict: string;
  date: string;
  explication: string;
  sources: CleSource[];
};

/** Déclaration du candidat ou de son entourage, vérifiée par une cellule de fact-checking. */
export type Declaration = {
  personne: string;
  date: string;
  citation: string;
  verdict: string;
  verificateur: string;
  url: string;
};

export type TypeInfluence = "alliance" | "argent" | "idees" | "distance";

export type Influence = {
  nom: string;
  type: TypeInfluence;
  niveau: NiveauPreuve;
  /** Poids visuel de 1 à 3. */
  poids: 1 | 2 | 3;
  texte: string;
  sources: CleSource[];
};

export type GroupeInfluences = {
  /** Zone de la grille (a, b, d, e dans l'artefact Fiches). */
  zone: string;
  titre: string;
  liens: Influence[];
};

export type Riposte = { argument: string; reponse: string };

export type ApportRelation = "electorat" | "argent" | "idees" | "international" | "appareil";

/** Gravité d'un point de vigilance, du plus grave au moins grave. */
export type GraviteVigilance = "condamnation" | "procedure" | "plainte" | "sans-suite";

export type PointVigilance = { gravite: GraviteVigilance; libelle: string; date: string; texte: string };

export type Relation = {
  cercle: 1 | 2 | 3;
  nom: string;
  role: string;
  apport: ApportRelation;
  lien: string;
  expert?: { auteur: string; texte: string };
  vigilance: PointVigilance[];
  reponse?: string;
  sources: CleSource[];
};

export type Personne = { cle: string; nom: string; nomCourt?: string };

export type Photo = { fichier: string; alt: string };

export type Candidat = {
  /** Clé courte de l'artefact Fiches (rn, lfi…). */
  cle: string;
  slug: string;
  /** Nom court affiché (« Le Pen », « Mélenchon »). */
  nomCourt: string;
  /** Nom affiché au centre des visuels (« Le Pen / Bardella »). */
  nomAffiche: string;
  /** Clé de tri alphabétique (nom de famille, sans accents). */
  nomTri: string;
  /** Nom complet du candidat (« Marine Le Pen »). */
  candidat: string;
  /** Qualité éventuelle (« présidente », pour un ticket). */
  qualite?: string;
  parti: string;
  partiCourt: string;
  /** Mention du Premier ministre (« Jordan Bardella Premier ministre », « Pas de Premier ministre désigné »). */
  premierMinistre: string;
  photos: Photo[];
  titre: string;
  chapeau: string;
  chapeaux: {
    programme: string;
    justice: string;
    alliances: string;
    influences: string;
    votes: string;
    declarations: string;
    factchecks: string;
  };
  libelles: {
    colonneVote: string;
    tuileVotes?: string;
    typeVote?: string;
    colonneRiposte: string;
    tuileEquipe: string;
    tuileAlliances: string;
    tuileFactchecks: string;
    sousTitreFactchecks: string;
    tuileJustice: string;
  };
  recherche: { exempleSaisie: string; exemples: string[]; motsCles: string; noms: string[] };
  personnes: Personne[];
  /** Personnes dont les affaires sont listées, dans l'ordre d'affichage. */
  personnesJustice: string[];
  noteJustice: { texte: string; sources: CleSource[] };
  sourcesSupplementaires: CleSource[];
  /** « Son programme en bref » (Fiches, entrée 10) : ce que le candidat met lui-même en avant, sans évaluation. */
  synthese?: Synthese;
  programme: Mesure[];
  justice: Affaire[];
  alliances: Alliance[];
  votesDetailles: VoteDetaille[];
  votes: Vote[];
  factchecks: FactCheck[];
  declarations: Declaration[];
  influences: GroupeInfluences[];
  riposte: Riposte[];
  equipe: Relation[];
};

/** Sections (onglets) d'une fiche, dans l'ordre de la grille commune. */
export type CleSection =
  | "programme"
  | "affaires"
  | "alliances"
  | "equipe"
  | "nebuleuse"
  | "votes"
  | "declarations"
  | "factchecks"
  | "riposte"
  | "sources";

/* ── Accueil : le spectre en orbites ─────────────────────── */

/** Thème des orbites de l'accueil (les 4 mêmes autour de chaque candidat). */
export type ThemeOrbite = { id: string; libelle: string; titre: string };

/** Position d'un candidat sur un thème, reprise de sa fiche. */
export type PositionAccueil = {
  /** Quelques mots, affichés sur l'orbite. */
  court: string;
  /** Détail affiché dans la bulle. */
  detail: string;
  /** Clé de la source dans data/fiches/sources.ts. */
  source: CleSource;
  /** Deux positions du même groupe sur un thème sont reliées par un trait (« même position »). */
  groupe?: string;
};

/** Candidat en retrait sur la scène : petite étoile, sans mesures (claude/decisions-vue-macro.md, entrées 8 à 11). */
export type CandidatEnRetrait = {
  nom: string;
  /** Photo propre à l'accueil (dans public/accueil/). */
  photo?: string;
  /** Slug de la fiche : sa photo sert de médaillon, et un clic ouvre la fiche. */
  fiche?: string;
  /** Place fixe sur la scène (centre de l'étoile, en px), utilisée quand la disposition est fixe. */
  x?: number;
  y?: number;
};

export type SpectreAccueil = {
  /** Vrai tant que les positions ne viennent pas des données réelles (affiche le bandeau). */
  fictif: boolean;
  /** "fixe" : ordre de premierPlan et places x, y des candidats en retrait ; "hasard" : tirage à chaque visite. */
  disposition: "fixe" | "hasard";
  /** Slugs des fiches des candidats du premier plan. */
  premierPlan: string[];
  enRetrait: CandidatEnRetrait[];
  themes: ThemeOrbite[];
  /** Position de chaque candidat (slug) sur chaque thème (id). */
  positions: Record<string, Record<string, PositionAccueil>>;
  textes: {
    fictif: string;
    positionsAVenir: string;
    enRetrait: string;
    bandeau: string;
    source: string;
    memePosition: string;
    piedDePage: string;
  };
};

/** Données propres à l'outil de recherche « On m'a dit que ». */
export type DonneesRecherche = {
  synonymes: string[][];
  motsVides: string[];
  /** Mots qui désignent un candidat ou un parti, en plus des noms de chaque fiche. */
  nomsGeneriques: string[];
};
