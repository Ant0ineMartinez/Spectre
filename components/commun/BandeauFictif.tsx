import { site } from "@/data/site";
import styles from "./BandeauFictif.module.css";

/**
 * Règle de neutralité : tant qu'une page montre des données fictives, ce bandeau reste visible.
 * La page le place elle-même, selon le jeu de données qu'elle affiche.
 */
export function BandeauFictif({ texte = site.bandeauFictif }: { texte?: string }) {
  return (
    <p className={styles.bandeau} role="note">
      {texte}
    </p>
  );
}
