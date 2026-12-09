import { site } from "@/data/site";
import { liens, type Route, type Vue } from "@/lib/routes";
import { Logo } from "./Logo";
import styles from "./EnTete.module.css";

/** Vue rattachée à chaque lien de l'en-tête (une fiche relève de « Candidats »). */
const vueDuLien = (href: string): Vue[] => {
  const vue = href.replace(/^#/, "") as Vue;
  return vue === "candidats" ? ["candidats", "fiche"] : [vue];
};

export function EnTete({ route }: { route: Route }) {
  const estActif = (href: string) => vueDuLien(href).includes(route.vue);
  const allerAuContenu = (e: React.MouseEvent) => {
    // L'ancre sert à la navigation : on déplace le focus sans la changer.
    e.preventDefault();
    document.getElementById("contenu")?.focus();
  };

  return (
    <header className={styles.entete}>
      <a href="#contenu" className={styles.evitement} onClick={allerAuContenu}>
        Aller au contenu
      </a>
      <div className={styles.interieur}>
        <a href={liens.accueil} className={styles.logo} aria-current={route.vue === "accueil" ? "page" : undefined}>
          <Logo />
          <span>{site.nom}</span>
        </a>
        <nav aria-label="Navigation principale" className={styles.nav}>
          {site.navigation.map((lien) => (
            <a key={lien.href} href={lien.href} className={styles.lien} aria-current={estActif(lien.href) ? "page" : undefined}>
              {lien.libelle}
            </a>
          ))}
          <a
            href={site.verifier.href}
            className={styles.bouton}
            aria-current={estActif(site.verifier.href) ? "page" : undefined}
          >
            {site.verifier.libelle}
          </a>
        </nav>
      </div>
    </header>
  );
}
