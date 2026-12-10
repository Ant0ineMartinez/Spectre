/*
  Réglages et textes du Face-à-face (claude/decisions-face-a-face.md ; prototype version 1796885201-65d5).

  Les données viennent des fiches (Fiches, entrées 8 et 9) : chaque mesure porte son thème (`th`) et
  ses chiffres (`ann`, `eco`, `eva`, `prog`, `verif`), chaque vote son thème. lib/face-a-face.ts les lit ;
  plus rien n'est recopié à la main.
*/

export const reglagesFaceAFace = {
  /** Thèmes proposés, dans l'ordre de la liste (clés de data/fiches/referentiels.ts). */
  themes: ["retraites", "sante", "energie"],
  /** Programme comparé : un chiffre d'un autre programme n'est jamais mis en face (Fiches, entrée 8). */
  programme: "2027",
  /** Titre provisoire du point de chaque thème, en attendant claude/decisions-themes.md. */
  titresPoints: { retraites: "Âge légal de départ" } as Record<string, string>,
  /** Une mesure par candidat et par thème, sans sujet commun imposé (Fiches, « Couverture pour le Face-à-face »). */
  titreParDefaut: "La mesure retenue dans chaque fiche",
};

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
  jurAbsent: "Aucun verdict juridique dans la fiche",
  donneesAu: (date: string) => `Données au ${date}`,
  publies: (n: number, total: number) => `points publiés à ce jour : ${n} sur ${total}`,
  pointDeRupture: (n: number, provisoire: boolean) =>
    `Point de rupture ${n}${provisoire ? " · provisoire, en attente de la conversation Thèmes" : ""}`,
  lignes: {
    proposition: "La proposition",
    cout: (unite?: string) => (unite ? `Coût annoncé → évalué (${unite})` : "Coût annoncé → évalué"),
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
  precisionSujets: "D’un candidat à l’autre, la mesure retenue peut porter sur un sujet différent.",
  autresProgrammes: (progs: string) => `Évaluations d’anciens programmes (${progs}) : voir la fiche, elles ne sont pas comparées ici.`,
  unitesDifferentes: "Unités différentes : pas d’échelle commune.",
  voirMesure: "Voir la mesure dans la fiche →",
  nombreSources: (n: number) => (n === 1 ? "1 source" : `${n} sources`),
  aucunVote: "Aucun vote dans la fiche",
  aucunVoteTheme: "Aucun vote sur ce thème dans la fiche",
  ongletVotes: "Onglet Votes de la fiche →",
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
