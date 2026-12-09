import { useMemo, useSyncExternalStore } from "react";
import { lireRoute, type Route } from "./routes";

const abonner = (rappel: () => void) => {
  window.addEventListener("hashchange", rappel);
  return () => window.removeEventListener("hashchange", rappel);
};

/** Route courante, lue dans l'ancre de l'adresse et mise à jour à chaque changement. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(abonner, () => window.location.hash, () => "");
  return useMemo(() => lireRoute(hash), [hash]);
}
