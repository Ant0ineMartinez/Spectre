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

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** Date ISO partielle (« 2022 », « 2024-06 », « 2026-11-17 ») en clair (« 2022 », « juin 2024 », « 17 nov. 2026 »). */
export function datePartielle(iso: string): string {
  const [a, m, j] = iso.split("-");
  if (!m) return a;
  const mois = MOIS_COURTS[Number(m) - 1];
  return j ? `${Number(j)} ${mois} ${a}` : `${mois} ${a}`;
}

/** Date ISO en jour/mois (« 2026-12-10 » → « 10/12 »). */
export const jourMois = (iso: string) => {
  const [, m, j] = iso.split("-");
  return j && m ? `${j}/${m}` : iso;
};
