/*
  Phrase transmise du bloc « On m'a dit que » de l'accueil à la page Vérifier.
  L'adresse d'un artefact ne transmet que l'ancre, pas de paramètre ?q= : la phrase passe en mémoire.
*/
let phrase = "";

export const memoriserPhrase = (p: string) => {
  phrase = p;
};

/** Rend la phrase en attente (une seule fois) et la vide. */
export const reprendrePhrase = () => {
  const p = phrase;
  phrase = "";
  return p;
};
