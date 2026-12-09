/*
  Sources propres à « On m'a dit que », absentes de data/fiches/sources.ts.
  Ce fichier n'est pas généré : l'import des fiches ne l'écrase pas.
*/
import { sources as sourcesFiches } from "@/data/fiches/sources";
import type { Source } from "@/lib/types";

export const sourcesVerifier: Record<string, Source> = {
  // claude/decisions-on-m-a-dit-que.md, entrée 8 (LP-2) : verdict « Vrai » sur les positions passées du RN, via Poligraph.
  tf1Frexit: {
    titre: "TF1 Info, 30 mai 2024",
    url: "https://www.tf1info.fr/elections/europeennes-2024-le-rassemblement-national-a-t-il-deja-defendu-un-frexit-et-une-sortie-de-l-euro-2301750.html",
    nature: "Cellule de vérification d’une chaîne privée",
  },
};

/** Toutes les sources : celles des fiches, puis celles de « On m'a dit que ». */
export const toutesSources: Record<string, Source> = { ...sourcesFiches, ...sourcesVerifier };
