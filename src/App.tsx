import { useEffect, useRef } from "react";
import { Halos } from "@/components/accueil/Halos";
import { EnTete } from "@/components/commun/EnTete";
import { PiedDePage } from "@/components/commun/PiedDePage";
import { TransitionAmbiance } from "@/components/commun/TransitionAmbiance";
import { spectre } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { site } from "@/data/site";
import { ambianceDe, type Route } from "@/lib/routes";
import { useRoute } from "@/lib/useRoute";
import { Accueil } from "./pages/Accueil";
import { Candidats } from "./pages/Candidats";
import { FaceAFace } from "./pages/FaceAFace";
import { Fiche } from "./pages/Fiche";
import { Introuvable } from "./pages/Introuvable";
import { Themes } from "./pages/Themes";
import { Verifier } from "./pages/Verifier";

const TITRES: Record<Route["vue"], string> = {
  accueil: "",
  candidats: "Les candidats",
  fiche: "",
  "face-a-face": "Face-à-face",
  verifier: "On m’a dit que…",
  themes: "Les thèmes",
  introuvable: "Page introuvable",
};

function titreDe(route: Route) {
  const titre = route.vue === "fiche" ? fiches.find((f) => f.slug === route.slug)?.nomAffiche : TITRES[route.vue];
  return titre ? `${titre} · ${site.nom}` : site.nom;
}

function Page({ route }: { route: Route }) {
  switch (route.vue) {
    case "accueil":
      return <Accueil />;
    case "candidats":
      return <Candidats />;
    case "fiche":
      return <Fiche slug={route.slug!} section={route.section} />;
    case "face-a-face":
      return <FaceAFace />;
    case "verifier":
      return <Verifier />;
    case "themes":
      return <Themes />;
    default:
      return <Introuvable />;
  }
}

export function App() {
  const route = useRoute();
  const ambiance = ambianceDe(route);
  const contenu = useRef<HTMLElement>(null);
  const premierAffichage = useRef(true);

  // Changement de page : titre, retour en haut, focus sur le contenu pour les lecteurs d'écran.
  useEffect(() => {
    document.title = titreDe(route);
    if (premierAffichage.current) {
      premierAffichage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    contenu.current?.focus({ preventScroll: true });
  }, [route.vue, route.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="ambiance" data-ambiance={ambiance}>
      {ambiance === "sombre" && <Halos />}
      <EnTete route={route} />
      <main id="contenu" ref={contenu} tabIndex={-1}>
        <Page route={route} />
      </main>
      <PiedDePage statut={route.vue === "accueil" ? spectre.textes.piedDePage : undefined} />
      <TransitionAmbiance />
    </div>
  );
}
