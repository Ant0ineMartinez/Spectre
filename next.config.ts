import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export statique : `npm run build` produit le site complet dans `out/`, sans serveur.
  output: "export",
  // Chaque page devient un dossier avec son index.html (compatible avec tous les hébergeurs gratuits).
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
