import { useEffect, useMemo, useRef } from "react";
import { mouvementReduit } from "@/lib/mouvement";
import {
  SectionAffaires,
  SectionAlliances,
  SectionDeclarations,
  SectionEquipe,
  SectionFactchecks,
  SectionNebuleuse,
  SectionProgramme,
  SectionRiposte,
  SectionSources,
  SectionVotes,
} from "@/components/fiche/sections";
import { NavCandidats, Onglets } from "@/components/fiche/navigation";
import { EnTeteFiche, RechercheFiche, TableauDeBord } from "@/components/fiche/tete";
import { ProgrammeEnBref } from "@/components/fiche/ProgrammeEnBref";
import styles from "@/components/fiche/fiche.module.css";
import { ORDRE_SECTIONS, sectionsFiche, texteFiche } from "@/data/fiche";
import { fiches, importFiches } from "@/data/fiches";
import { dateLongue, decomptes as calculerDecomptes, tuiles as calculerTuiles } from "@/lib/fiche";
import { liens } from "@/lib/routes";
import type { Candidat, CleSection } from "@/lib/types";
import { Introuvable } from "./Introuvable";

const CONTENU: Record<CleSection, (p: { c: Candidat }) => React.ReactNode> = {
  programme: SectionProgramme,
  affaires: SectionAffaires,
  alliances: SectionAlliances,
  equipe: SectionEquipe,
  nebuleuse: SectionNebuleuse,
  votes: SectionVotes,
  declarations: SectionDeclarations,
  factchecks: SectionFactchecks,
  riposte: SectionRiposte,
  sources: SectionSources,
};

const CHAPEAUX: Partial<Record<CleSection, keyof Candidat["chapeaux"]>> = {
  programme: "programme",
  affaires: "justice",
  alliances: "alliances",
  nebuleuse: "influences",
  votes: "votes",
  declarations: "declarations",
  factchecks: "factchecks",
};


export function Fiche({ slug, section }: { slug: string; section?: string }) {
  const c = fiches.find((f) => f.slug === slug);
  const decomptes = useMemo(() => (c ? calculerDecomptes(c) : null), [c]);
  const tuiles = useMemo(() => (c ? calculerTuiles(c) : []), [c]);
  const barre = useRef<HTMLDivElement>(null);
  const depuisOnglet = useRef(false);

  const actif: CleSection = (ORDRE_SECTIONS as string[]).includes(section ?? "") ? (section as CleSection) : "programme";

  // Arrivée sur une section depuis un autre endroit (accueil, tuile, recherche) : on amène la barre d'onglets en haut.
  useEffect(() => {
    if (!section) return;
    if (depuisOnglet.current) {
      depuisOnglet.current = false;
      return;
    }
    barre.current?.scrollIntoView({ block: "start", behavior: mouvementReduit() ? "auto" : "smooth" });
  }, [slug, section]);

  if (!c || !decomptes) return <Introuvable />;

  const choisirOnglet = (s: CleSection) => {
    depuisOnglet.current = true;
    window.location.hash = liens.fiche(c.slug, s);
  };
  const ouvrirSection = (s: CleSection) => {
    if (s === actif) barre.current?.scrollIntoView({ block: "start", behavior: mouvementReduit() ? "auto" : "smooth" });
    window.location.hash = liens.fiche(c.slug, s);
  };

  const Contenu = CONTENU[actif];
  const cleChapeau = CHAPEAUX[actif];
  const chapeau = cleChapeau ? c.chapeaux[cleChapeau] : sectionsFiche[actif].chapeau;

  return (
    <div className={styles.fiche}>
      <aside className={styles.colonneGauche}>
        <NavCandidats actif={c.slug} />
      </aside>

      <div className={styles.colonneCentre}>
        <EnTeteFiche c={c} />

        <div className={styles.tableauPrincipal}>
          <h2 className={styles.titreTableau}>{texteFiche.tableau.titre}</h2>
          <p className={styles.sousTitreTableau}>{texteFiche.tableau.sousTitre}</p>
          <TableauDeBord tuiles={tuiles} actif={actif} ouvrir={ouvrirSection} />
        </div>

        <ProgrammeEnBref c={c} />

        <RechercheFiche c={c} ouvrir={ouvrirSection} />

        <div ref={barre} className={styles.ancreOnglets}>
          <Onglets c={c} sections={ORDRE_SECTIONS} decomptes={decomptes} actif={actif} choisir={choisirOnglet} />
        </div>

        <section
          id={`panneau-${actif}`}
          role="tabpanel"
          aria-labelledby={`onglet-${c.slug}-${actif}`}
          className={styles.panneau}
        >
          <h2>{sectionsFiche[actif].titre}</h2>
          {chapeau ? <p className={styles.chapeauSection}>{chapeau}</p> : null}
          <Contenu c={c} />
        </section>

        <p className={styles.pied}>Fiches arrêtées au {dateLongue(importFiches.dateDonnees)}.</p>
      </div>

      <aside className={styles.colonneDroite} aria-label={texteFiche.tableau.titre}>
        <p className={styles.navTitre}>{texteFiche.tableau.titre}</p>
        <TableauDeBord tuiles={tuiles} actif={actif} ouvrir={ouvrirSection} compact />
      </aside>
    </div>
  );
}
