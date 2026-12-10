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

/** Date ISO (2026-12-09) en format court français (09/12/2026). */
export function dateCourte(iso: string): string {
  const [a, m, j] = iso.split("-");
  return `${j}/${m}/${a}`;
}
