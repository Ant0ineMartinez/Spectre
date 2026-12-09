import type { FormatValeur } from "./types";

const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** « 5,5 % », « 1 réacteur », « 4 000 médecins », « Pour ». */
export function formaterValeur(valeur: number, format: FormatValeur): string {
  if (format.libelles && valeur in format.libelles) return format.libelles[valeur];
  const unite = valeur <= 1 && format.uniteSingulier ? format.uniteSingulier : format.unite;
  // Intl utilise une espace fine insécable pour les milliers ; on garde une insécable avant l'unité.
  return unite ? `${nombre.format(valeur)} ${unite}` : nombre.format(valeur);
}

/** Initiales d'un nom (« Le Pen / Bardella » → « LP »). */
export function initiales(nom: string): string {
  return nom
    .split("/")[0]
    .split(/\s+/)
    .filter((m) => /^\p{Lu}/u.test(m))
    .map((m) => m[0])
    .join("")
    .slice(0, 2);
}
