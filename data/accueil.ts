/*
  Données de l'accueil.

  ⚠ Le spectre en orbites est FICTIF : mesures et positions reprises du prototype vue macro
  (Home.dc.html). Elles ne sont pas celles des candidats. Les vraies positions viendront de la
  conversation Thèmes (table « positions » : candidat × thème × point de rupture).

  Photos : vraies photos sur ces données fictives, y compris dans la version partagée (choix d'Antoine,
  `claude/decisions-vue-macro.md`). Retirer `photoDe` d'un candidat affiche sa lettre à la place.
  Attribution des photos : ordre alphabétique des noms (A Glucksmann, B Le Pen, C Lisnard, D Mélenchon),
  sans lien avec les mesures.
*/
import { fiches } from "@/data/fiches";
import type { SpectreAccueil } from "@/lib/types";

const fictif = (s: string) => `${s} (fictif)`;

export const spectre: SpectreAccueil = {
  fictif: true,

  candidats: [
    { id: "A", libelle: "Candidat A", photoDe: "glucksmann" },
    { id: "B", libelle: "Candidat B", photoDe: "le-pen" },
    { id: "C", libelle: "Candidat C", photoDe: "lisnard" },
    { id: "D", libelle: "Candidat D", photoDe: "melenchon" },
  ],

  // Candidats en retrait (entrée 11) : petites étoiles sur les côtés, positions à venir.
  enRetrait: [
    { nom: "Gabriel Attal", photo: "accueil/gabriel-attal.jpg" },
    { nom: "Édouard Philippe", fiche: "philippe" },
    { nom: "Bruno Retailleau", photo: "accueil/bruno-retailleau.jpg" },
  ],

  orbites: {
    A: ["age", "tva", "reac", "propo"],
    B: ["age", "franch", "reac", "tva"],
    C: ["medecins", "tva", "franch", "ric"],
    D: ["penib", "ric", "propo", "sept"],
  },

  mesures: [
    {
      id: "age",
      theme: "RETRAITES",
      titre: "Âge légal de départ",
      min: 60,
      max: 66,
      graduations: [60, 62, 64, 66],
      format: { unite: "ans" },
      valeurs: { A: 62, B: 64, C: 64, D: null },
      propositions: {
        A: "Retour à 62 ans pour tous",
        B: "Maintien à 64 ans",
        C: "64 ans, retour à 60 pour les carrières longues",
      },
      libellesCourts: { A: "Retraite à 62 ans", B: "Retraite à 64 ans" },
      sources: { A: fictif("Programme · nov. 2026"), B: fictif("Discours · oct. 2026"), C: fictif("Programme · sept. 2026") },
    },
    {
      id: "penib",
      theme: "RETRAITES",
      titre: "Critères de pénibilité rétablis",
      min: 0,
      max: 4,
      graduations: [0, 2, 4],
      format: { unite: "critères", uniteSingulier: "critère" },
      valeurs: { A: 4, B: null, C: null, D: 0 },
      propositions: { A: "Rétablir 4 critères de pénibilité", D: "Statu quo : aucun critère rétabli" },
      libellesCourts: { D: "Pénibilité : statu quo" },
      sources: { A: fictif("Programme · nov. 2026"), D: fictif("Entretien · nov. 2026") },
    },
    {
      id: "tva",
      theme: "ÉNERGIE",
      titre: "TVA sur l’électricité",
      min: 0,
      max: 20,
      graduations: [0, 5.5, 10, 20],
      format: { unite: "%" },
      valeurs: { A: 5.5, B: 5.5, C: 20, D: null },
      propositions: {
        A: "TVA à 5,5 % sur l’électricité, le gaz et les carburants",
        B: "TVA à 5,5 % sur l’électricité",
        C: "TVA maintenue à 20 %, chèque énergie élargi",
      },
      libellesCourts: { A: "TVA énergie à 5,5 %", B: "TVA électricité à 5,5 %", C: "TVA électricité à 20 %" },
      sources: { A: fictif("Programme · nov. 2026"), B: fictif("Discours · oct. 2026"), C: fictif("Programme · sept. 2026") },
    },
    {
      id: "reac",
      theme: "ÉNERGIE",
      titre: "Nouveaux réacteurs nucléaires",
      min: 0,
      max: 14,
      graduations: [0, 7, 14],
      format: { unite: "réacteurs", uniteSingulier: "réacteur" },
      valeurs: { A: 14, B: 0, C: null, D: null },
      propositions: { A: "Construire 14 nouveaux réacteurs", B: "Prolonger le parc existant, aucun nouveau réacteur" },
      libellesCourts: { A: "14 nouveaux réacteurs", B: "Aucun nouveau réacteur" },
      sources: { A: fictif("Programme · nov. 2026"), B: fictif("Discours · oct. 2026") },
    },
    {
      id: "franch",
      theme: "SANTÉ",
      titre: "Plafond annuel des franchises médicales",
      min: 0,
      max: 50,
      graduations: [0, 25, 50],
      format: { unite: "€" },
      valeurs: { A: 50, B: 0, C: 25, D: null },
      propositions: { A: "Maintien du plafond à 50 €", B: "Suppression des franchises médicales", C: "Plafond abaissé à 25 € par an" },
      libellesCourts: { B: "Franchises supprimées", C: "Franchises à 25 €" },
      sources: { A: fictif("Entretien · oct. 2026"), B: fictif("Programme · nov. 2026"), C: fictif("Programme · sept. 2026") },
    },
    {
      id: "medecins",
      theme: "SANTÉ",
      titre: "Médecins salariés recrutés par l’État",
      min: 0,
      max: 4000,
      graduations: [0, 2000, 4000],
      format: { unite: "médecins", uniteSingulier: "médecin" },
      valeurs: { A: null, B: null, C: 4000, D: null },
      propositions: { C: "Recruter 4 000 médecins salariés par l’État" },
      libellesCourts: { C: "4 000 médecins salariés" },
      sources: { C: fictif("Programme · sept. 2026") },
    },
    {
      id: "ric",
      theme: "INSTITUTIONS",
      titre: "Référendum d’initiative citoyenne",
      min: 0,
      max: 100,
      graduations: [0, 100],
      format: { libelles: { 0: "Contre", 100: "Pour" } },
      valeurs: { A: null, B: 0, C: 100, D: 100 },
      propositions: { B: "Contre le RIC", C: "Instaurer le RIC", D: "Instaurer le RIC" },
      libellesCourts: { C: "Référendum citoyen", D: "Référendum citoyen" },
      sources: { B: fictif("Débat télévisé · nov. 2026"), C: fictif("Programme · sept. 2026"), D: fictif("Site de campagne · nov. 2026") },
    },
    {
      id: "propo",
      theme: "INSTITUTIONS",
      titre: "Proportionnelle aux législatives",
      min: 0,
      max: 100,
      graduations: [0, 50, 100],
      format: { libelles: { 0: "Aucune", 50: "Partielle", 100: "Intégrale" } },
      valeurs: { A: 100, B: 50, C: null, D: 100 },
      propositions: { A: "Proportionnelle intégrale", B: "Dose de proportionnelle de 20 %", D: "Proportionnelle intégrale" },
      libellesCourts: { A: "Proportionnelle intégrale", D: "Proportionnelle intégrale" },
      sources: { A: fictif("Programme · nov. 2026"), B: fictif("Entretien · oct. 2026"), D: fictif("Site de campagne · nov. 2026") },
    },
    {
      id: "sept",
      theme: "INSTITUTIONS",
      titre: "Mandat présidentiel unique de 7 ans",
      min: 0,
      max: 100,
      graduations: [0, 100],
      format: { libelles: { 0: "Contre", 100: "Pour" } },
      valeurs: { A: null, B: null, C: null, D: 100 },
      propositions: { D: "Septennat unique, non renouvelable" },
      libellesCourts: { D: "Septennat unique" },
      sources: { D: fictif("Site de campagne · nov. 2026") },
    },
  ],

  textes: {
    fictif: "Données fictives",
    positionsAVenir: "positions à venir",
    enRetrait: "en retrait",
    bandeau: "Données fictives dans le spectre : les mesures affichées ne sont pas celles des candidats.",
    sansPosition: "Pas de position connue",
    retour: "Revenir aux orbites",
    aideClic: "Cliquer pour aligner tous les candidats sur cette mesure",
    memePosition: "Même position",
    pause: "Mettre les animations en pause",
    reprise: "Relancer les animations",
    alignes: "Candidats alignés sur la mesure",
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
  },
};
