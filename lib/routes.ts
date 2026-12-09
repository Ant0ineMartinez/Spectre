/*
  Navigation par ancre (#candidats, #le-pen…) : un artefact claude.ai ne transmet que l'ancre
  de son adresse, ni chemin ni paramètre. Une section de fiche s'écrit #le-pen--programme.
*/
import { fiches } from "@/data/fiches";

export type Vue = "accueil" | "candidats" | "fiche" | "face-a-face" | "verifier" | "themes" | "introuvable";
export type Route = { vue: Vue; slug?: string; section?: string };

const SEPARATEUR = "--";
const VUES_SIMPLES: Vue[] = ["candidats", "face-a-face", "verifier", "themes"];

export function lireRoute(hash: string): Route {
  const brut = decodeURIComponent(hash.replace(/^#/, ""));
  if (!brut || brut === "accueil") return { vue: "accueil" };
  if ((VUES_SIMPLES as string[]).includes(brut)) return { vue: brut as Vue };
  const [slug, section] = brut.split(SEPARATEUR);
  if (fiches.some((f) => f.slug === slug)) return { vue: "fiche", slug, section };
  return { vue: "introuvable" };
}

export const liens = {
  accueil: "#accueil",
  candidats: "#candidats",
  faceAFace: "#face-a-face",
  verifier: "#verifier",
  themes: "#themes",
  fiche: (slug: string, section?: string) => `#${slug}${section ? SEPARATEUR + section : ""}`,
};

export const ambianceDe = (route: Route) => (route.vue === "accueil" ? "sombre" : "claire");
