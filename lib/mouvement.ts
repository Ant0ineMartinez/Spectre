/** Le système demande-t-il moins d'animations ? */
export const mouvementReduit = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
