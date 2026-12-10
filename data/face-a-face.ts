/*
  Données du Face-à-face (claude/decisions-face-a-face.md ; prototype version 1796885201-65d5).

  PROVISOIRE : les fiches n'ont pas encore de champs chiffrés structurés (`ann`, `eco`, `eva`),
  demande transmise à la conversation Fiches. En attendant, les valeurs du prototype sont recopiées
  ici à la main, chacune avec la clé de sa source dans data/fiches/sources.ts (même principe que les
  positions de l'accueil, vue macro entrée 12). Ce fichier disparaîtra quand les fiches porteront ces
  champs : une mise à jour d'une fiche ne se répercute pas toute seule ici.

  Un seul point disponible : Retraites → Âge légal de départ, pour les 5 candidats qui ont une fiche.
  Aucune évaluation indépendante 2027 dans les fiches : les chiffrages Montaigne de 2022 portent sur
  les programmes de 2022 et ne sont pas repris (`eva` vide).
*/
import type { ThemeFaceAFace } from "@/lib/types-face-a-face";

/** Date des données reprises des fiches. */
export const dateDonneesFaceAFace = "2026-12-09";

const JUR = "Aucun verdict juridique dans la fiche";
const VERIFIE = "09/12";

export const themesFaceAFace: ThemeFaceAFace[] = [
  {
    id: "retraites",
    libelle: "Retraites",
    points: [
      {
        id: "age-legal",
        titre: "Âge légal de départ",
        unite: "Md€ par an",
        provisoire: true, // en attente de claude/decisions-themes.md
        cases: {
          "le-pen": {
            prop: "Départ entre 60 et 62 ans selon l’âge d’entrée dans la vie active, 40 à 42 annuités, abrogation de la réforme de 2023 au 1er janvier 2028",
            src: "Présentation du 17 nov. 2026 · Public Sénat, AFP",
            sources: ["psr", "sudr"],
            ann: 18.6,
            annNote: "Coût brut en 2032, selon le RN",
            annSources: ["psr", "sudr"],
            eva: [],
            jur: JUR,
            actes: "Contre le report à 64 ans (2023) ; pour la suspension de la réforme (nov. 2025)",
            actesSrc: "LCP, 20 mars 2023 ; LCP, 12 nov. 2025",
            actesSources: ["lcpc", "lcps"],
            verifie: VERIFIE,
          },
          melenchon: {
            prop: "Abroger la réforme de 2023, revenir d’abord à 62 ans, puis « à terme » à 60 ans à taux plein après 40 annuités",
            src: "Programme 2027 · L’Essentiel de l’éco",
            sources: ["lfiSal"],
            ann: 9,
            annNote: "Retour à 62 ans seulement, selon LFI. Le passage à 60 ans n’est ni daté ni chiffré.",
            annSources: ["lfiSal"],
            eva: [],
            jur: JUR,
            actes: "Groupe LFI contre le report à 64 ans (2023) ; contre la suspension de la réforme (nov. 2025), jugée insuffisante",
            actesSrc: "LCP, 20 mars 2023 ; LCP et Brut, 12 nov. 2025",
            actesSources: ["lcpc", "lcps", "brutRet"],
            verifie: VERIFIE,
          },
          glucksmann: {
            prop: "Abroger la réforme de 2023 et fonder une nouvelle réforme sur la pénibilité, sans fixer d’âge légal",
            src: "Public Sénat, 30 sept. 2026 · LCP",
            sources: ["psRet", "lcpRet"],
            eva: [],
            jur: JUR,
            actes: "Député européen : pas de vote sur la réforme française",
            actesSrc: "Fiche Glucksmann, onglet Votes",
            actesSources: [],
            verifie: VERIFIE,
          },
          philippe: {
            prop: "Rétablir la réforme de 2023, puis porter l’âge légal à 65 ans en moins de dix ans, avec 45 annuités et une part de capitalisation obligatoire",
            src: "Public Sénat, 30 sept. 2026 · AFP, 9 déc. 2026",
            sources: ["psRet", "bxEP"],
            eco: 30,
            ecoNote: "À terme, selon sa campagne. Aucune évaluation indépendante publiée.",
            ecoSources: ["bxEP"],
            eva: [],
            jur: JUR,
            actes: "Groupe Horizons contre la suspension de la réforme (nov. 2025)",
            actesSrc: "LCP, 12 nov. 2025 ; Datan, scrutin sur la suspension",
            actesSources: ["lcpSusp", "datSusp"],
            verifie: VERIFIE,
          },
          lisnard: {
            prop: "Âge légal porté à 65 ans et capitalisation obligatoire visant un tiers des pensions",
            src: "Programme de déc. 2026 · The Local, 8 déc. 2026 ; AFP, 7 déc. 2026",
            sources: ["tlDL", "dhDL"],
            eva: [],
            jur: JUR,
            actes: "Jamais parlementaire : aucun vote",
            actesSrc: "Fiche Lisnard, onglet Votes",
            actesSources: [],
            verifie: VERIFIE,
          },
        },
      },
    ],
  },
  // Thèmes sans données réelles pour les candidats : désactivés dans la liste, « à venir ».
  { id: "sante", libelle: "Santé", points: [] },
  { id: "energie", libelle: "Énergie", points: [] },
];

/** Textes de la page. */
export const textesFaceAFace = {
  choisir: "Choisissez deux candidats",
  aideChoix: "Cliquez sur une photo pour l’ajouter ou la retirer. Seuls les candidats qui ont une fiche complète peuvent être comparés.",
  ficheAVenir: "Fiche à venir",
  aucunChoix: "Choisissez deux candidats pour lancer le face-à-face.",
  unChoix: "Choisissez un second candidat pour lancer le face-à-face.",
  surtitreTheme: "Face-à-face",
  libelleTheme: "Thème",
  aVenir: "à venir",
  sansScore: "Sans score ni vainqueur",
  donneesAu: (date: string) => `Données au ${date}`,
  publies: (n: number, total: number) => `points publiés à ce jour : ${n} sur ${total}`,
  pointDeRupture: (n: number, provisoire: boolean) =>
    `Point de rupture ${n}${provisoire ? " · provisoire, en attente de la conversation Thèmes" : ""}`,
  lignes: {
    proposition: "La proposition",
    cout: (unite: string) => `Coût annoncé → évalué (${unite})`,
    juridique: "Verdict juridique",
    ditFait: "Ce qu’il dit / ce qu’il a fait",
  },
  annonce: "Annoncé :",
  evalue: "Évalué :",
  economie: "Économie annoncée :",
  pasEvaluation: "pas d’évaluation indépendante à ce jour",
  uneEvaluation: "une seule évaluation à ce jour",
  concordantes: (n: number) => `${n} évaluations concordantes`,
  legendeEchelle: "Cercle vide : annoncé · Barre pleine : fourchette des évaluations",
  aucunCout: "Aucun coût à comparer sur une même échelle",
  ecoHorsEchelle: "Une économie annoncée n’est pas placée sur l’échelle des coûts.",
  nonChiffre: (verifie: string) => `Non chiffré à ce jour (vérifié le ${verifie})`,
  pasDePosition: (verifie: string) => `Pas de position connue (vérifié le ${verifie})`,
  ecart: "Écart factuel",
  aucunEcart: "Aucun écart relevé",
  presse: "Lectures de presse",
  presseAide: "Contexte, pas un verdict. Au moins deux médias de bords différents, sinon rien n’est retenu.",
  presseVide: "Aucune lecture de presse retenue",
  presseBord: (bord: string) => `bord : ${bord}`,
  piedPrincipe:
    "Aucun score, aucun gagnant. Les côtés suivent l’ordre alphabétique, pas le positionnement politique. Chaque chiffre affiche son auteur et sa date. Un écart entre ce qui est dit et ce qui a été fait n’est signalé que sur un acte prouvé par une source primaire.",
  piedDonnees: (date: string) => `Données reprises des fiches candidats (mise à jour du ${date}). Photos : fiches candidats, droits à vérifier.`,
  // Bord politique des médias (affiché quand des lectures de presse existeront).
  facteur: (date: string) => `Bord politique des médias : Facteur, relevé du ${date}`,
};
