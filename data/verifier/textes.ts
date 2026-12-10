/*
  Textes de « On m'a dit que » (claude/decisions-on-m-a-dit-que.md, « Les 3 statuts d'une réponse »).
  Textes provisoires des statuts, repris tels quels du doc.
*/
export const textesVerifier = {
  libelleChamp: "Phrase à vérifier",
  libelleBouton: "Vérifier",
  libelleExemples: "Exemples :",
  erreurVide: "Écrivez d’abord une phrase à vérifier.",
  statuts: {
    elements: "Votre phrase n’est pas vérifiée telle quelle. Voici les éléments de nos fiches qui en reprennent tous les termes.",
    rienCandidat: (noms: string) => `Nos fiches ne traitent pas ce point pour ${noms}.`,
    rien: "Nos fiches ne traitent pas ce point.",
    voirSaFiche: "Voir sa fiche →",
    absence: "L’absence d’élément dans nos fiches ne prouve rien.",
  },
  fiche: (nom: string) => `Votre saisie désigne ${nom}.`,
  ouvrirFiche: "Ouvrir sa fiche →",
  // Entrée 12 : Attal et Retailleau n'ont pas de fiche, seules les questions fréquentes les concernent.
  sansFiche: (nom: string) => `${nom} n’a pas encore de fiche : seules les questions vérifiées le concernent pour l’instant.`,
  verifiee: {
    miseAJour: (date: string) => `Mise à jour le ${date}`,
    sources: "Sources",
    verdictsOrigine: "Verdicts des cellules de vérification",
    vousCherchez: "Vous cherchez peut-être :",
    // Phrase sans nom de candidat qui correspond à plusieurs questions : aucune n'est mise en avant.
    plusieurs: "Plusieurs questions vérifiées correspondent à votre phrase :",
    dansLesFiches: "Dans les fiches",
  },
  nombreSources: (n: number) => (n === 0 ? "Aucune source" : n === 1 ? "1 source" : `${n} sources`),
  lienFiche: "Voir dans la fiche →",
  lienComplet: "Voir la réponse complète →",
};
