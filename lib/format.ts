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
