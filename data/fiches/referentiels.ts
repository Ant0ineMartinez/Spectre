/*
  Thèmes et évaluateurs des fiches (tables `themes` et `evaluateurs`).
  Fichier généré par `npm run import:fiches` depuis l'artefact Fiches (version 1796904830-7f46).
  Ne pas modifier à la main : la prochaine importation l'écraserait.
*/
import type { Evaluateur } from "@/lib/types";

/** Clés provisoires, en attendant le doc Thèmes. */
export const themes: Record<string, string> = {
  "retraites": "Retraites",
  "sante": "Santé",
  "energie": "Énergie",
  "budget": "Budget et impôts",
  "pouvoir-achat": "Pouvoir d’achat",
  "institutions": "Institutions",
  "immigration": "Immigration",
  "international": "International et défense",
  "travail": "Travail",
  "education": "Éducation",
  "societe": "Société",
  "securite": "Sécurité et justice",
  "ecologie": "Écologie",
  "logement": "Logement"
};

export const evaluateurs: Record<string, Evaluateur> = {
  "im": {
    "nom": "Institut Montaigne",
    "court": "Institut Montaigne",
    "nature": "Think tank financé par des entreprises et des particuliers",
    "orientation": "Libérale",
    "detail": "Se dit indépendant et apartisan. Son fondateur, Claude Bébéar (AXA), défendait « une vision à la fois libérale et sociale ».",
    "sources": [
      "imHom",
      "imFin"
    ]
  },
  "minefi": {
    "nom": "Ministère de l’Économie et des Finances",
    "court": "Bercy",
    "nature": "Administration de l’État",
    "orientation": "Gouvernement en place",
    "detail": "Chiffrage publié en juin 2024, pendant la campagne des législatives, sous le gouvernement de Gabriel Attal, adversaire du RN dans cette élection.",
    "sources": [
      "psBercy"
    ]
  }
};
