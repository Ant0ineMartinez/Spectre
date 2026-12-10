/*
  Mesure à montrer dans l'onglet Programme (lien « Voir la mesure discutée » du bloc « Son programme en bref »,
  Fiches, entrée 10). L'adresse ne porte que l'ancre de l'onglet : la mesure visée passe en mémoire, et la carte
  concernée s'ouvre et se place à l'écran.
*/
let visee = "";
const EVENEMENT = "spectre:mesure-visee";

export function viserMesure(id: string) {
  visee = id;
  window.dispatchEvent(new Event(EVENEMENT));
}

/** Rend l'id visé s'il correspond, et le consomme. */
export function prendreMesureVisee(id: string): boolean {
  if (visee !== id) return false;
  visee = "";
  return true;
}

export function surMesureVisee(rappel: () => void): () => void {
  window.addEventListener(EVENEMENT, rappel);
  return () => window.removeEventListener(EVENEMENT, rappel);
}
