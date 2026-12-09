import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fiches } from "@/data/fiches";

/*
  Les photos ne sont pas versionnées (dépôt public, droits non vérifiés) : elles peuvent manquer.
  Ce module, exécuté au rendu côté serveur, ne renvoie que les photos présentes dans public/.
*/
export function photoPresente(fichier: string | undefined): string | null {
  if (!fichier) return null;
  return existsSync(join(process.cwd(), "public", fichier)) ? fichier : null;
}

/** Première photo présente de la fiche, par slug. */
export function photoDeFiche(slug: string | undefined): string | null {
  const fiche = fiches.find((f) => f.slug === slug);
  return photoPresente(fiche?.photos[0]?.fichier);
}
