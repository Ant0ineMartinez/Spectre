/*
  Textes et réglages communs à tout le site.
  Les composants ne contiennent aucun texte éditorial : tout part d'ici ou des fichiers de données.
*/

export const site = {
  nom: "Spectre Politique",
  description:
    "Ce que chaque candidat à la présidentielle 2027 propose, ce qu'il a voté, ce que disent les faits. Tout est sourcé, tout est comparable.",

  navigation: [
    { libelle: "Candidats", href: "#candidats" },
    { libelle: "Thèmes", href: "#themes" },
    { libelle: "Face-à-face", href: "#face-a-face" },
  ],

  /** Bouton « On m'a dit que… », présent dans l'en-tête de toutes les pages. */
  verifier: { libelle: "On m’a dit que…", href: "#verifier" },

  piedDePage: {
    mentions: ["Spectre Politique · outil d’utilité publique", "Méthode · Sources · Mentions légales"],
    statut: "Version de travail, non publiée",
  },

  /** Bandeau affiché sur toute page qui montre des données fictives. */
  bandeauFictif: "Données fictives : cette page sert à valider la présentation, pas à informer.",

  sondages: {
    /*
      Loi du 19 juillet 1977 : aucun sondage publié la veille et le jour du scrutin.
      Passer à false pour masquer partout le critère « en tête des sondages ».
    */
    afficherCritere: true,
  },
} as const;

/** Textes des pages encore vides ou en construction. */
export const pages = {
  accueil: {
    surtitre: "PRÉSIDENTIELLE 2027",
    titre: "Le spectre",
    baseline: [
      "Ce que chaque candidat propose, ce qu’il a voté, ce que disent les faits.",
      "Tout est sourcé, tout est comparable.",
      "Votre avis, sans intermédiaire.",
    ],
  },
  candidats: {
    surtitre: "Les candidats",
    titre: "Une fiche par candidat",
    intro:
      "Programme, justice, alliances, équipe, votes, déclarations vérifiées. Chaque fait porte sa source et son niveau de preuve.",
  },
  faceAFace: {
    surtitre: "Face-à-face",
    titre: "Deux candidats, un thème",
    intro:
      "Leurs propositions, leurs coûts et leurs actes, côte à côte. Sans score ni vainqueur : c’est vous qui concluez.",
  },
  verifier: {
    surtitre: "Vérifier une affirmation",
    titre: "On m’a dit que…",
    intro:
      "Écrivez ce que vous avez entendu sur un candidat. Nous cherchons ce qui est établi, discuté ou contesté dans les fiches, avec leurs sources, et nous disons quand rien n’est concluant.",
  },
  themes: {
    surtitre: "Les thèmes",
    titre: "Bientôt disponible",
    intro:
      "Un thème, tous les candidats : ce qui fait consensus, les points de rupture, et qui se place où. Les premiers thèmes : santé et accès aux soins, retraites, énergie.",
  },
  enConstruction: "Page en construction",
} as const;
