/*
  « Signaler une erreur » (décision d'Antoine A3, voie Tally retenue le 9 décembre).
  Le lien ouvre un formulaire Tally, sans compte, avec deux champs cachés préremplis :
  `page` (l'adresse de la page, ancre comprise) et `phrase` (la phrase vérifiée, s'il y en a une).
  Les réponses vont dans une feuille Google Sheets que la conversation « Signalements » du projet lit.
*/
import { site } from "@/data/site";

/** Adresse du formulaire, avec la page et la phrase préremplies ; null tant que le formulaire n'existe pas. */
export function lienSignalement(phrase?: string): string | null {
  const base = site.signalement.formulaire;
  if (!base) return null;
  const url = new URL(base);
  if (typeof window !== "undefined") url.searchParams.set("page", window.location.hash || "#accueil");
  if (phrase) url.searchParams.set("phrase", phrase.slice(0, 300));
  return url.toString();
}
