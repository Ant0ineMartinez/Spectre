"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/data/site";
import { Logo } from "./Logo";
import styles from "./EnTete.module.css";

const sansBarreFinale = (chemin: string) => (chemin.length > 1 ? chemin.replace(/\/$/, "") : chemin);

export function EnTete() {
  const chemin = sansBarreFinale(usePathname() ?? "/");
  const estActif = (href: string) => chemin === href || chemin.startsWith(href + "/");

  return (
    <header className={styles.entete}>
      <a href="#contenu" className={styles.evitement}>
        Aller au contenu
      </a>
      <div className={styles.interieur}>
        <Link href="/" className={styles.logo} aria-current={chemin === "/" ? "page" : undefined}>
          <Logo />
          <span>{site.nom}</span>
        </Link>
        <nav aria-label="Navigation principale" className={styles.nav}>
          {site.navigation.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className={styles.lien}
              aria-current={estActif(lien.href) ? "page" : undefined}
            >
              {lien.libelle}
            </Link>
          ))}
          <Link
            href={site.verifier.href}
            className={styles.bouton}
            aria-current={estActif(site.verifier.href) ? "page" : undefined}
          >
            {site.verifier.libelle}
          </Link>
        </nav>
      </div>
    </header>
  );
}
