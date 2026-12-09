import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Chemins relatifs : le site est publié comme un artefact claude.ai, qui ne charge ses fichiers que par chemin relatif.
  base: "./",
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  build: {
    outDir: "dist",
    // Pas de dossier commençant par « _ » : ces noms sont réservés par l'hébergement des artefacts.
    assetsDir: "assets",
    emptyOutDir: true,
  },
  server: { port: 3000 },
  preview: { port: 3000 },
});
