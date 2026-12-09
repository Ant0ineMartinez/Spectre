/*
  Données de l'accueil.

  Le spectre en orbites montre de VRAIES positions, reprises des fiches candidats
  (claude/decisions-vue-macro.md, entrée 12) : 4 thèmes identiques autour de chaque candidat du
  premier plan. Elles sont recopiées à la main depuis les fiches : une mise à jour d'une fiche ne se
  répercute pas toute seule ici (voir question 16 du journal dev).
  Règle Budget : on affiche ce que le candidat annonce ; l'évaluation indépendante va dans le détail.
*/
import { fiches } from "@/data/fiches";
import type { SpectreAccueil } from "@/lib/types";
import { typographier } from "@/lib/typographie";

const t = typographier;

export const spectre: SpectreAccueil = {
  fictif: false,

  /*
    Disposition fixe, demandée par Antoine en commentaires sur le site (9 décembre, 15 h) :
    Glucksmann et Le Pen intervertis, Retailleau en haut à droite, Attal près de Philippe.
    Le doc vue macro prévoit un tirage au sort : passer à "hasard" pour y revenir.
  */
  disposition: "fixe",

  // Premier plan (décision d'Antoine) : slugs des fiches, dans l'ordre des emplacements (gauche à droite).
  premierPlan: ["melenchon", "glucksmann", "lisnard", "le-pen"],

  // Candidats en retrait (entrée 11) : petites étoiles sur les côtés, positions à venir.
  // x et y : place fixe sur la scène (sinon tirée au sort parmi les emplacements prévus).
  enRetrait: [
    { nom: "Gabriel Attal", photo: "accueil/gabriel-attal.jpg", x: 150, y: 320 },
    { nom: "Édouard Philippe", fiche: "philippe", x: 80, y: 250 },
    { nom: "Bruno Retailleau", photo: "accueil/bruno-retailleau.jpg", x: 1280, y: 40 },
  ],

  // Les 4 thèmes, dans l'ordre de l'orbite.
  themes: [
    { id: "retraites", libelle: "RETRAITES", titre: "Âge de départ" },
    { id: "budget", libelle: "BUDGET", titre: "Dépenses et recettes" },
    { id: "pouvoir", libelle: "POUVOIR D’ACHAT", titre: "Revenus" },
    { id: "institutions", libelle: "INSTITUTIONS", titre: "Réformes" },
  ],

  // court : sur l'orbite · detail : dans la bulle · source : clé de data/fiches/sources.ts
  // groupe : deux positions de même groupe sur un thème sont reliées (« même position »).
  positions: {
    "le-pen": {
      retraites: {
        court: t("60 ans, 40 annuités"),
        detail: t("Départ entre 60 et 62 ans, à 60 ans avec 40 annuités. En 2022, un coût évalué près de 3 fois supérieur à l’annonce (9,6 → 26,5 Md€ par an)."),
        source: "imr",
        groupe: "60-ans-40-annuites",
      },
      budget: {
        court: t("68 Md€ annoncés (2022)"),
        detail: t("Programme 2022 : 68,3 Md€ de dépenses nouvelles et de baisses d’impôts selon la candidate, 119,6 Md€ selon l’Institut Montaigne. Aucun chiffrage 2027 relevé dans la fiche."),
        source: "imsyn22",
      },
      pouvoir: {
        court: t("TVA énergie à 5,5 %"),
        detail: t("TVA à 5,5 % sur l’énergie : environ 8 € gagnés par plein, 10 à 11 Md€ de coût par an. Interdite sur les carburants par le droit européen."),
        source: "imtva",
      },
      institutions: {
        court: t("Référendum immigration"),
        detail: t("Inscrire le programme immigration dans la Constitution par référendum direct, sans contrôle du juge ni vote du Sénat. Procédure contestée."),
        source: "sud",
      },
    },
    melenchon: {
      retraites: {
        court: t("62 puis 60 ans"),
        detail: t("Retour à 62 ans d’abord, puis 60 ans à taux plein après 40 annuités. En 2022, un coût évalué à 85,8 Md€ par an ; la version 2027 n’est ni datée ni chiffrée."),
        source: "lfiSal",
        groupe: "60-ans-40-annuites",
      },
      budget: {
        court: t("106 Md€ de recettes"),
        detail: t("Budget présenté en octobre 2026 : 106 Md€ de recettes nouvelles pour 82 Md€ de dépenses, et 25 Md€ pour la dette. Des économistes jugent ces recettes « optimistes »."),
        source: "lcpCB",
      },
      pouvoir: {
        court: t("Smic à 1 700 € net"),
        detail: t("Hausse immédiate du Smic à 1 700 € net, soit environ 220 € de plus par mois. Le coût pour les employeurs n’est pas chiffré."),
        source: "lcpP",
      },
      institutions: {
        court: t("6e République"),
        detail: t("Un référendum direct pour lancer une Assemblée constituante, la proportionnelle et la fin du 49.3. Procédure contestée."),
        source: "lcpP",
      },
    },
    glucksmann: {
      retraites: {
        court: t("Abroger, âge non fixé"),
        detail: t("Abroger la réforme de 2023 et miser sur la pénibilité, sans dire quel âge légal il retiendrait."),
        source: "psRet",
      },
      budget: {
        court: t("Taxe méga-héritages"),
        detail: t("Une taxe sur le 1 % des plus gros héritages pour financer la baisse de la CSG. Ni le coût ni le rendement ne sont chiffrés."),
        source: "enRG",
      },
      pouvoir: {
        court: t("Baisse de la CSG"),
        detail: t("Baisse de la CSG pour les salariés sous 4 000 € net par mois : +85 à 150 € net par mois. Constitutionnalité incertaine."),
        source: "enRG",
      },
      institutions: {
        court: t("Proportionnelle, RIC"),
        detail: t("Proportionnelle, dissolution après l’élection, fin du 49.3 et référendum d’initiative citoyenne. Révision constitutionnelle nécessaire."),
        source: "enRG",
      },
    },
    lisnard: {
      retraites: {
        court: t("65 ans, capitalisation"),
        detail: t("Âge légal à 65 ans et un tiers des pensions par capitalisation. En novembre, il refusait encore de fixer un âge : l’AFP juge son programme « fluctuant »."),
        source: "tlDL",
      },
      budget: {
        court: t("200 Md€ d’économies"),
        detail: t("80 Md€ d’économies la première année, au moins 200 Md€ par an en fin de mandat. Chiffres détaillés promis pour janvier 2027."),
        source: "eeDL",
      },
      pouvoir: {
        court: t("Économies en salaire"),
        detail: t("60 % des économies rendues aux salariés en salaire net. Montant par salarié non chiffré à ce jour."),
        source: "eeDL",
      },
      institutions: {
        court: t("Septennat, référendums"),
        detail: t("Retour du septennat, référendums élargis, Conseil constitutionnel recentré. Contraire aux engagements européens en l’état."),
        source: "eeDL",
      },
    },
  },

  textes: {
    fictif: "Données fictives",
    positionsAVenir: "positions à venir",
    enRetrait: "en retrait",
    bandeau: "Données fictives dans le spectre : les positions affichées ne sont pas celles des candidats.",
    source: "Source :",
    memePosition: "Même position",
    // Pied de page de l'accueil : date des fiches d'où les positions sont recopiées.
    piedDePage: "Positions tirées des fiches candidats, au 9 décembre 2026",
  },
};

/** Bloc « On m'a dit que » de l'accueil. Les exemples : le premier de chaque fiche, pour l'équilibre. */
export const blocVerifier = {
  titre: "On m’a dit que…",
  intro:
    "Tapez une phrase entendue au repas ou à la télé : l’outil cherche dans les fiches ce qui est établi, discuté ou contesté, avec ses sources.",
  libelleChamp: "Phrase à vérifier",
  libelleBouton: "Vérifier",
  libelleExemples: "Exemples :",
  erreurVide: "Écrivez d’abord une phrase à vérifier.",
  erreurTropCourt: "Ajoutez un mot-clé plus précis.",
  aucunResultat: "Rien de concluant pour l’instant dans les fiches vérifiées.",
  lienComplet: "Voir la réponse complète →",
  lienFiche: "Voir dans la fiche →",
  avertissement: "Recherche par mots-clés : elle rapproche votre phrase des faits des fiches, elle ne juge pas la phrase.",
  exemples: fiches.map((f) => f.recherche.exemples[0]).filter(Boolean),
  exempleSaisie: fiches[0]?.recherche.exempleSaisie ?? "",
};

/** Triptyque de l'accueil (entrée 13 : cartes de 680 px, effet « verre liquide »). */
export const triptyque = {
  candidats: {
    numero: "01",
    titre: "Les candidats",
    texte: "Une fiche par candidat : programme, votes, déclarations, affaires. Chaque fait porte son niveau de preuve.",
    appel: "Ouvrir les fiches →",
    href: "#candidats",
  },
  faceAFace: {
    numero: "02",
    titre: "Face-à-face",
    texte: "Deux candidats, un thème : leurs propositions, leurs coûts et leurs actes, côte à côte. Sans score ni vainqueur.",
    appel: "Ouvrir le face-à-face →",
    href: "#face-a-face",
  },
  themes: {
    numero: "03",
    titre: "Les thèmes",
    texte: "Un thème, tous les candidats : ce qui fait consensus, les points de rupture, et qui se place où.",
    badge: "Bientôt disponible",
    // Décor de la carte (entrée 13) : noms de thèmes en serif sur plusieurs plans de flou.
    decor: ["Retraites", "Énergie", "Pouvoir d’achat", "Santé", "Institutions", "Budget", "Sécurité"],
  },
};
