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

export type Mesure = {
  titre: string;
  niveau: NiveauPreuve;
  /** Chiffre mis en avant (ex. « 9,6 → 26,5 Md€ / an »). */
  chiffre?: string;
  resume: string;
  proposition: string;
  reproche: string;
  verdictJuridique?: string;
  contexte?: string;
  pointDeVue?: { auteur: string; texte: string; nuance?: string };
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

/** Mise en forme d'une valeur sur l'axe d'une mesure. */
export type FormatValeur = {
  /** Unité au pluriel (« ans », « % », « réacteurs »). */
  unite?: string;
  /** Unité quand la valeur vaut 0 ou 1 (« réacteur »). */
  uniteSingulier?: string;
  /** Libellés à la place des nombres (ex. 0 : « Contre », 100 : « Pour »). */
  libelles?: Record<number, string>;
};

/** Un point de rupture chiffré : chaque candidat y a une valeur, ou pas de position connue. */
export type MesurePhare = {
  id: string;
  theme: string;
  titre: string;
  min: number;
  max: number;
  graduations: number[];
  format: FormatValeur;
  /** Valeur par candidat (identifiant du spectre) ; null = pas de position connue. */
  valeurs: Record<string, number | null>;
  /** Proposition complète, par candidat. */
  propositions: Record<string, string>;
  /** Libellé court affiché sur l'orbite (à défaut : le titre de la mesure). */
  libellesCourts: Record<string, string>;
  sources: Record<string, string>;
};

export type CandidatSpectre = {
  id: string;
  libelle: string;
  /** Slug de la fiche dont la photo sert de médaillon. */
  photoDe?: string;
};

/** Candidat en retrait sur la scène : petite étoile, sans mesures (claude/decisions-vue-macro.md, entrées 8 à 11). */
export type CandidatEnRetrait = {
  nom: string;
  /** Photo propre à l'accueil (dans public/accueil/). */
  photo?: string;
  /** Slug de la fiche : sa photo sert de médaillon, et un clic ouvre la fiche. */
  fiche?: string;
};

export type SpectreAccueil = {
  /** Vrai tant que les mesures ne viennent pas des données réelles. */
  fictif: boolean;
  candidats: CandidatSpectre[];
  enRetrait: CandidatEnRetrait[];
  mesures: MesurePhare[];
  /** Mesures phares de chaque candidat, dans l'ordre de l'orbite. */
  orbites: Record<string, string[]>;
  textes: {
    fictif: string;
    positionsAVenir: string;
    enRetrait: string;
    bandeau: string;
    sansPosition: string;
    retour: string;
    aideClic: string;
    memePosition: string;
    pause: string;
    reprise: string;
    alignes: string;
  };
};

/** Données propres à l'outil de recherche « On m'a dit que ». */
export type DonneesRecherche = {
  synonymes: string[][];
  motsVides: string[];
  /** Mots qui désignent un candidat ou un parti, en plus des noms de chaque fiche. */
  nomsGeneriques: string[];
};
