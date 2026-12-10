import { useEffect, useState } from "react";
import { ambianceDe, lireRoute } from "@/lib/routes";
import styles from "./TransitionAmbiance.module.css";

/*
  Passage de l'accueil (sombre) aux pages intérieures (claires) : la page défile vers le bas pendant
  qu'un fond clair monte depuis le bas de l'écran, puis la page intérieure apparaît en haut.
  Seulement pour un clic sur un lien de l'accueil vers une page claire ; supprimé si le système
  demande moins d'animations.
*/
const DUREE_MONTEE = 850; // ms, à garder en accord avec le CSS
const DUREE_FONDU = 300;

type Etape = "repos" | "montee" | "fondu";

export function TransitionAmbiance() {
  const [etape, setEtape] = useState<Etape>("repos");

  useEffect(() => {
    let minuteries: number[] = [];

    const surClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const lien = (e.target as Element | null)?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!lien || lien.target === "_blank") return;
      const cible = lien.getAttribute("href") ?? "";
      const depart = lireRoute(window.location.hash);
      const arrivee = lireRoute(cible);
      if (ambianceDe(depart) !== "sombre" || arrivee.vue === "introuvable" || ambianceDe(arrivee) !== "claire") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      e.preventDefault();
      setEtape("montee");
      // La page sombre défile vers le bas pendant que le clair monte.
      window.scrollBy({ top: Math.round(window.innerHeight * 0.45), behavior: "smooth" });
      minuteries = [
        window.setTimeout(() => {
          window.location.hash = cible; // la page claire s'affiche en haut, sous le voile
          setEtape("fondu");
        }, DUREE_MONTEE),
        window.setTimeout(() => setEtape("repos"), DUREE_MONTEE + DUREE_FONDU),
      ];
    };

    document.addEventListener("click", surClic);
    return () => {
      document.removeEventListener("click", surClic);
      minuteries.forEach(clearTimeout);
    };
  }, []);

  if (etape === "repos") return null;
  return <div className={styles.voile} data-etape={etape} aria-hidden="true" />;
}
