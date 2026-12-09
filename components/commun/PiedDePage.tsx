import { site } from "@/data/site";
import styles from "./PiedDePage.module.css";

/** `statut` remplace la mention de fin, par exemple la date des données d'une page. */
export function PiedDePage({ statut }: { statut?: string }) {
  return (
    <footer className={styles.pied}>
      <div className={styles.interieur}>
        {site.piedDePage.mentions.map((mention) => (
          <span key={mention}>{mention}</span>
        ))}
        <span>{statut ?? site.piedDePage.statut}</span>
      </div>
    </footer>
  );
}
