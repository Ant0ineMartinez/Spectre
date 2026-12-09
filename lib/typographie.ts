/*
  Typographie française appliquée aux textes importés :
  espaces insécables devant : ; ? ! » et après «, entre un nombre et son unité,
  dans les milliers, et apostrophes typographiques.
*/
const INSECABLE = " ";
const FINE = " ";

export function typographier(texte: string): string {
  if (/^https?:\/\//.test(texte)) return texte;
  return texte
    .replace(/(\p{L})'(?=\p{L})/gu, "$1’")
    .replace(/« +/g, `«${INSECABLE}`)
    .replace(/ +»/g, `${INSECABLE}»`)
    .replace(/ +:(?=\s|$)/g, `${INSECABLE}:`)
    .replace(/ +([;?!])/g, `${FINE}$1`)
    .replace(/(\d) (?=\d{3}\b)/g, `$1${INSECABLE}`)
    .replace(/(\d) (?=(%|€|Md€|M€|k€|ans?\b|°))/g, `$1${INSECABLE}`);
}
