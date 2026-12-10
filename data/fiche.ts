/*
  Textes fixes des fiches candidats, repris de l'artefact Fiches (communs à tous les candidats).
  Les textes propres à chaque candidat sont dans data/fiches/ (générés par l'import).
*/
import type { CleSection } from "@/lib/types";

export const sectionsFiche: Record<CleSection, { onglet: string; titre: string; chapeau?: string }> = {
  programme: { onglet: "Programme", titre: "Programme : les mesures contestées" },
  affaires: { onglet: "Justice", titre: "Justice et affaires" },
  alliances: { onglet: "Alliances", titre: "Alliances et liens extérieurs" },
  equipe: {
    onglet: "Équipe",
    titre: "Équipe et relations",
    chapeau:
      "Les personnes qui comptent autour du candidat, en deux couches : le lien, puis les points de vigilance. Le candidat ne répond pas de chaque acte de son entourage, et la présomption d’innocence s’applique aux procédures en cours.",
  },
  nebuleuse: { onglet: "Influences", titre: "Nébuleuse d’influences" },
  votes: { onglet: "Votes", titre: "Votes à l’Assemblée" },
  declarations: { onglet: "Déclarations", titre: "Leurs déclarations, vérifiées" },
  factchecks: { onglet: "Fact-checks", titre: "Fact-checks : à ne pas reprendre" },
  riposte: {
    onglet: "Riposte",
    titre: "Ce qu’ils répondront, et quoi répondre",
    chapeau: "Les meilleurs arguments de leurs soutiens. Reconnaître ce qui est vrai rend la réponse plus crédible.",
  },
  sources: {
    onglet: "Sources",
    titre: "Sources",
    chapeau:
      "Orientation indicative, à ne pas confondre avec une note de fiabilité. Privilégier les sources officielles et les recoupements.",
  },
};

export const texteFiche = {
  navigation: { titre: "Candidats", aVenir: "à venir", sections: "Sections de la fiche" },
  donneesArretees: "Données arrêtées au",
  enBref: {
    titre: "Son programme en bref",
    voirMesure: "Voir la mesure discutée →",
    verifieLe: (date: string) => `Vérifié le ${date}.`,
  },
  tableau: {
    titre: "La fiche en un coup d’œil",
    sousTitre: "Des décomptes, pas des notes. Cliquer sur une tuile ouvre la section.",
  },
  recherche: {
    titre: "On m’a dit que…",
    intro:
      "Tapez une phrase entendue au repas ou à la télé : l’outil cherche dans toute la fiche ce qui est établi, discuté ou faux, avec ses sources.",
    libelleChamp: "Phrase à vérifier",
    bouton: "Vérifier",
    exemples: "Exemples :",
    erreurVide: "Tapez une phrase à vérifier.",
    autreCandidat: "Votre phrase parle de",
    voirSaFiche: "voir sa fiche",
    // Statut « rien » (On m'a dit que, entrée 3) : jamais de « sujet voisin ».
    aucunResultat: "Cette fiche ne traite pas ce point. L’absence d’élément ne prouve rien.",
    voirDansLaFiche: "Voir dans la fiche",
  },
  carte: {
    proposition: "La proposition",
    reproche: "Le reproche",
    verdictJuridique: "Verdict juridique",
    impact: "Impact économique",
    lesChiffres: "Les chiffres",
    aucunChiffre: "Aucun chiffre publié, ni par le candidat ni par un évaluateur indépendant.",
    verifieLe: (date: string) => `Vérifié le ${date}.`,
    retombees: "Retombées",
    viable: "Viable ?",
    souhaitable: "Souhaitable ?",
    pointDeVue: "Un point de vue",
    comparer: "Comparer",
    consensus: "Ce qui fait consensus",
    discute: "Ce qui reste discuté",
    contexte: "Le contexte",
    voirDetail: "Voir la proposition et le détail",
    masquerDetail: "Masquer le détail",
  },
  equipe: {
    schema: "Cercles de l’entourage : choisir une personne",
    contour: "Contour : point de vigilance le plus fort ·",
    gravites: { condamnation: "Condamnation", procedure: "Procédure en cours", plainte: "Plainte", "sans-suite": "Aucun" },
    cercle: "Cercle",
    lien: "Le lien",
    expert: "Lecture d’expert",
    vigilance: "Points de vigilance",
    reponse: "Sa réponse :",
    avertissement:
      "Pilote : 3 relations par candidat, parmi les plus citées par la presse. Le reste de l’entourage sera ajouté selon une règle commune à tous les candidats.",
  },
  influences: {
    legende: "Couleur du point : niveau de preuve",
    afficherAccusations: (n: number) => `Afficher ${n > 1 ? `les ${n} liens` : "le lien"} au niveau « Accusation »`,
    masquerAccusations: "Masquer les accusations",
    accusationsMasquees:
      "Les liens au niveau « Accusation » (un seul média, contestés) sont masqués par défaut.",
  },
  votes: { colonneTexte: "Texte", colonneLecture: "Ce que ça montre", ecart: "Écart avec sa proposition :" },
  declarations: {
    tous: "Tous",
    filtrer: "Filtrer par personne",
    synthese: (n: number, vrai: number, mitige: number, faux: number) =>
      `${n} déclaration${n > 1 ? "s" : ""} : ${vrai} vraies ou plutôt vraies, ${mitige} à moitié vraies ou trompeuses, ${faux} fausses ou plutôt fausses`,
    lireVerification: "Lire la vérification",
    avertissement:
      "Les cellules de fact-checking vérifient surtout les affirmations qui paraissent douteuses : cette répartition ne mesure pas la sincérité d’une personne. Elle n’a de sens que comparée à la même liste pour les autres candidats.",
  },
  factchecks: {
    avertissement:
      "Source : base Poligraph, qui agrège les vérifications de l’AFP, de Franceinfo, du Monde, de TF1 Info et d’autres cellules reconnues.",
  },
  riposte: { colonneReponse: "Réponse factuelle" },
  aVerifier: {
    titre: "Reste à vérifier avant de compléter la fiche",
    points: [
      "Croiser les chiffrages de l’Institut Montaigne avec ceux de l’OFCE.",
      "Liens non revendiqués (familles, mariages, réseaux) : à vérifier au cas par cas.",
      "Lecture gauche / centre / droite de chaque sujet, comme sur Facteur.",
      "Appliquer les mêmes requêtes Poligraph (affaires, déclarations vérifiées) à chaque candidat, pour que les fiches soient comparables.",
      "Lire en entier les analyses des Surligneurs (réservées aux adhérents).",
    ],
  },
  sectionVide: "Rien à afficher dans cette section : le chapeau ci-dessus en donne la raison.",
  liste: {
    voirFiche: "Ouvrir la fiche →",
    aVenir: "Fiche à venir",
  },
};

/** Ordre des onglets (claude/decisions-fiches-candidats.md, « Grille commune »). */
export const ORDRE_SECTIONS: CleSection[] = [
  "programme",
  "affaires",
  "alliances",
  "equipe",
  "nebuleuse",
  "votes",
  "declarations",
  "factchecks",
  "riposte",
  "sources",
];
