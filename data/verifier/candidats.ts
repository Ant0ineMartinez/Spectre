/*
  Candidats sans fiche reconnus par « On m'a dit que » (claude/decisions-on-m-a-dit-que.md, entrée 12).
  Ils ne sont trouvés que par les questions fréquentes (règle 7) : aucune fiche à chercher, aucun lien de fiche.
  Noms de recherche normalisés (minuscules, sans accents), comme `recherche.noms` dans les fiches.
*/
export type CandidatSansFiche = { slug: string; nom: string; noms: string[] };

export const candidatsSansFiche: CandidatSansFiche[] = [
  { slug: "attal", nom: "Gabriel Attal", noms: ["attal", "gabriel", "renaissance"] },
  { slug: "retailleau", nom: "Bruno Retailleau", noms: ["retailleau", "bruno", "republicains", "lr"] },
];
