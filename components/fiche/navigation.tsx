import { Medaillon } from "@/components/commun/Medaillon";
import { sectionsFiche, texteFiche } from "@/data/fiche";
import { fiches, fichesAVenir } from "@/data/fiches";
import { initiales } from "@/lib/format";
import { NIVEAUX_PREUVE } from "@/lib/libelles";
import { liens } from "@/lib/routes";
import type { Candidat, CleSection, NiveauPreuve } from "@/lib/types";
import styles from "./fiche.module.css";

/** Colonne de gauche : les candidats (ordre de l'artefact Fiches), les fiches à venir, la légende. */
export function NavCandidats({ actif }: { actif: string }) {
  return (
    <nav className={styles.nav} aria-label={texteFiche.navigation.titre}>
      <p className={styles.navTitre}>{texteFiche.navigation.titre}</p>
      <ul className={styles.navListe}>
        {fiches.map((f) => (
          <li key={f.slug}>
            <a
              href={liens.fiche(f.slug)}
              className={styles.navCandidat}
              aria-current={f.slug === actif ? "page" : undefined}
            >
              <Medaillon photo={f.photos[0]?.fichier} repli={initiales(f.candidat)} taille={32} className={styles.navPhoto} />
              <span>
                {f.nomAffiche}
                <small>{f.partiCourt}</small>
              </span>
            </a>
          </li>
        ))}
        {fichesAVenir.map((a) => (
          <li key={a.candidat}>
            <span className={`${styles.navCandidat} ${styles.navAVenir}`}>
              <Medaillon photo={null} repli={initiales(a.candidat)} taille={32} className={styles.navPhoto} />
              <span>
                {a.candidat}
                <small>
                  {a.partiCourt} · {texteFiche.navigation.aVenir}
                </small>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.legende}>
        {(Object.keys(NIVEAUX_PREUVE) as NiveauPreuve[]).map((n) => (
          <span key={n}>
            <span className={styles.badge} data-niveau={n}>
              {NIVEAUX_PREUVE[n].libelle}
            </span>{" "}
            {NIVEAUX_PREUVE[n].definition.replace(/\.$/, "").toLowerCase()}
          </span>
        ))}
      </div>
    </nav>
  );
}

type PropsOnglets = {
  c: Candidat;
  sections: CleSection[];
  decomptes: Record<CleSection, number>;
  actif: CleSection;
  choisir: (s: CleSection) => void;
};

/** Barre d'onglets collante ; flèches gauche et droite pour passer d'un onglet à l'autre. */
export function Onglets({ c, sections, decomptes, actif, choisir }: PropsOnglets) {
  const clavier = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = sections.indexOf(actif);
    const j = (i + (e.key === "ArrowRight" ? 1 : -1) + sections.length) % sections.length;
    choisir(sections[j]);
    document.getElementById(`onglet-${c.slug}-${sections[j]}`)?.focus();
  };
  return (
    <div className={styles.onglets} role="tablist" aria-label={texteFiche.navigation.sections} onKeyDown={clavier}>
      {sections.map((s) => (
        <button
          key={s}
          id={`onglet-${c.slug}-${s}`}
          role="tab"
          type="button"
          aria-selected={s === actif}
          aria-controls={`panneau-${s}`}
          tabIndex={s === actif ? 0 : -1}
          onClick={() => choisir(s)}
        >
          {sectionsFiche[s].onglet}
          {decomptes[s] ? <span>{decomptes[s]}</span> : null}
        </button>
      ))}
    </div>
  );
}
