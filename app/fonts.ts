import localFont from "next/font/local";

/*
  Polices servies depuis le dépôt (aucun appel à Google au chargement).
  Pour changer la police des titres : remplacer ce fichier .woff2 et son nom ci-dessous.
  Les composants n'utilisent que le jeton --police-titres (styles/tokens.css).
*/
export const policeTitres = localFont({
  src: [{ path: "./fonts/source-serif-4-latin-600-normal.woff2", weight: "600", style: "normal" }],
  variable: "--font-titres",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

export const policeTexte = localFont({
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-texte",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});
