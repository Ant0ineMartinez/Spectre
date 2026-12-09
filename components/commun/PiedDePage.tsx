import { useRoute } from "@/lib/useRoute";
import { lienSignalement } from "@/lib/signalement";
import { site } from "@/data/site";
import styles from "./PiedDePage.module.css";

/** `statut` remplace la mention de fin, par exemple la date des données d'une page. */
export function PiedDePage({ statut }: { statut?: string }) {
  useRoute(); // recalcule le lien (page préremplie) à chaque changement de page
  const signaler = lienSignalement();
  return (
    <footer className={styles.pied}>
      <div className={styles.interieur}>
        {site.piedDePage.mentions.map((mention) => (
          <span key={mention}>{mention}</span>
        ))}
        {/* Garde-fou : « Signaler une erreur » visible sur toutes les pages. */}
        {signaler ? (
          <a href={signaler} target="_blank" rel="noopener noreferrer" className={styles.signaler}>
            {site.signalement.libelle}
          </a>
        ) : null}
        <span>{statut ?? site.piedDePage.statut}</span>
      </div>
    </footer>
  );
}
