/*
  Sources propres à « On m'a dit que », absentes de data/fiches/sources.ts.
  Ce fichier n'est pas généré : l'import des fiches ne l'écrase pas.
  Annexe C (thème Europe, entrée 12) : sources données avec leur URL dans le doc ; celles qui sont déjà
  dans les fiches à la même adresse gardent leur clé (tleRG, psRG, lcpP, eeDL, tlDL).
*/
import { sources as sourcesFiches } from "@/data/fiches/sources";
import type { Source } from "@/lib/types";

const TLE = "Média d’information européenne";
const PARL = "Chaîne parlementaire publique";

export const sourcesVerifier: Record<string, Source> = {
  /* ATT-EU */
  tleAtt: {
    titre: "Toute l’Europe, 3 déc. 2026",
    url: "https://www.touteleurope.eu/vie-politique-des-etats-membres/programmes-de-la-presidentielle-2027-l-europe-souveraine-dans-le-programme-de-gabriel-attal/",
    nature: TLE,
  },
  psAtt: {
    titre: "Public Sénat, 17 sept. 2026",
    url: "https://www.publicsenat.fr/actualites/politique/gabriel-attal-veut-construire-les-etats-unis-deurope-proposition-choc-pour-relancer-lideal-europeen",
    nature: PARL,
  },
  lcpAtt: {
    titre: "LCP, 17 sept. 2026",
    url: "https://lcp.fr/actualites/etats-unis-d-europe-d-ou-vient-cette-idee-que-gabriel-attal-remet-au-gout-du-jour-441859",
    nature: PARL,
  },
  /* RG-EU (avec tleRG et psRG des fiches) */
  lkRG: {
    titre: "Linkiesta, tribune signée R. Glucksmann (en italien), 17 févr. 2025",
    url: "https://www.linkiesta.it/2025/02/raphael-glucksmann-appello-ucraina/",
    nature: "Tribune du candidat dans un quotidien en ligne italien",
  },
  lcpRGmai: {
    titre: "LCP, 26 mai 2026",
    url: "https://lcp.fr/actualites/presidentielle-raphael-glucksmann-devoile-les-premieres-lignes-de-son-possible-programme",
    nature: PARL,
  },
  /* LP-EU */
  euCube: {
    titre: "Euronews, Le Cube, 17 sept. 2026",
    url: "https://fr.euronews.com/my-europe/2026/09/17/marine-le-pen-veut-elle-ou-non-organiser-un-referendum-sur-le-frexit-si-elle-est-elue",
    nature: "Cellule de vérification d’Euronews",
  },
  psLP22: {
    titre: "Public Sénat, 14 avr. 2022",
    url: "https://www.publicsenat.fr/actualites/politique/sur-l-europe-marine-le-pen-a-t-elle-vraiment-change-202482",
    nature: PARL,
  },
  dhLP: {
    titre: "Belga, repris par La DH, 7 déc. 2026",
    url: "https://www.dhnet.be/dernieres-depeches/2026/12/07/le-pen-veut-une-alliance-france-italie-espagne-pour-une-grande-reforme-de-lue-Y27MNTP46ZCUDLK7RB7HHF24UY/",
    nature: "Dépêche d’agence de presse belge",
  },
  delors: {
    titre: "Centre Jacques Delors, 29 mai 2026",
    url: "https://www.delorscentre.eu/en/publications/detail/publication/the-strategic-dilemma-of-the-rassemblement-national",
    nature: "Think tank (Hertie School), orientation pro-européenne",
  },
  /* DL-EU (avec eeDL et tlDL des fiches) */
  neDL: {
    titre: "Nouvelle Énergie, discours de Saint-Raphaël, 3 juil. 2026",
    url: "https://www.unenouvelleenergie.fr/app/uploads/2026/07/Discours-de-David-Lisnard-a-Saint-Raphael.pdf",
    nature: "Site du candidat",
  },
  /* JLM-EU (avec lcpP des fiches) */
  aecEU: {
    titre: "Programme « L’Avenir en commun » 2027, chapitre 1 (mis à jour le 7 nov. 2026)",
    url: "https://melenchon2027.fr/?p=26663",
    nature: "Programme du candidat",
  },
  tleJLMeu: {
    titre: "Toute l’Europe, 2 déc. 2026",
    url: "https://www.touteleurope.eu/vie-politique-des-etats-membres/programmes-de-la-presidentielle-2027-l-europe-en-confrontation-de-jean-luc-melenchon/",
    nature: TLE,
  },
  tnLFI: {
    titre: "La Grande Conversation (Terra Nova), 15 mai 2024",
    url: "https://www.lagrandeconversation.com/app/uploads/2024/05/protestataire-ou-euro-critique-la-strategie-europeenne-de-la-france-insoumise-la-grande-conversation.pdf",
    nature: "Think tank, centre gauche",
  },
  /* BR-EU */
  tleBR: {
    titre: "Toute l’Europe, 4 déc. 2026",
    url: "https://www.touteleurope.eu/vie-politique-des-etats-membres/presidentielle-2027-l-europe-des-etats-dans-le-programme-de-bruno-retailleau/",
    nature: TLE,
  },
  arBR: {
    titre: "avecretailleau.fr, rubrique « projet », mesure 01.04 (consulté le 10 déc. 2026)",
    url: "https://avecretailleau.fr/projet",
    nature: "Site de campagne du candidat",
  },
  psBRrev: {
    titre: "Public Sénat, 3 sept. 2026 (réforme constitutionnelle)",
    url: "https://www.publicsenat.fr/actualites/politique/presidentielle-2027-bruno-retailleau-veut-renverser-la-table-avec-une-profonde-reforme-constitutionnelle",
    nature: PARL,
  },
  psBRcop: {
    titre: "Public Sénat, 3 sept. 2026 (« révolution copernicienne »)",
    url: "https://www.publicsenat.fr/actualites/politique/presidentielle-2027-bruno-retailleau-propose-une-revolution-copernicienne-dans-laquelle-la-constitution-ne-serait-plus-le-bouclier-qui-prote",
    nature: PARL,
  },
  psBRref: {
    titre: "Public Sénat, 13 févr. 2026",
    url: "https://www.publicsenat.fr/actualites/politique/referendum-sur-limmigration-primaute-du-droit-national-le-projet-de-bruno-retailleau-est-il-faisable",
    nature: PARL,
  },
};

/** Toutes les sources : celles des fiches, puis celles de « On m'a dit que ». */
export const toutesSources: Record<string, Source> = { ...sourcesFiches, ...sourcesVerifier };
