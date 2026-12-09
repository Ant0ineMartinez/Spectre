import { site } from "@/data/site";
import styles from "./PiedDePage.module.css";

export function PiedDePage() {
  return (
    <footer className={styles.pied}>
      <div className={styles.interieur}>
        {site.piedDePage.mentions.map((mention) => (
          <span key={mention}>{mention}</span>
        ))}
        <span>{site.piedDePage.statut}</span>
      </div>
    </footer>
  );
}
