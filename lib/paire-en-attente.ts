/*
  Paire transmise de la carte « Face-à-face » de l'accueil à la page Face-à-face : la page s'ouvre
  sur la paire que montrait la carte. En mémoire seulement (pas d'ancre propre à une paire en v1).
*/
let paire: string[] = [];

export const memoriserPaire = (ids: string[]) => {
  paire = ids;
};

/** Rend la paire en attente (une seule fois) et la vide. */
export const reprendrePaire = () => {
  const p = paire;
  paire = [];
  return p;
};
