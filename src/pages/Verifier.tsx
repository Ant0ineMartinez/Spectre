import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { TetePage } from "@/components/commun/TetePage";
import { ReponseVerification } from "@/components/verifier/ReponseVerification";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";
import { textesVerifier as t } from "@/data/verifier/textes";
import { reprendrePhrase } from "@/lib/phrase-en-attente";
import { liens } from "@/lib/routes";
import { verifier } from "@/lib/verifier";
import type { Reponse } from "@/lib/types-verifier";
import styles from "./Verifier.module.css";

/** Exemples : le premier de chaque fiche (les exemples de l'accueil, qui font partie de la batterie de tests). */
const EXEMPLES = fiches.map((f) => f.recherche.exemples[0]).filter(Boolean);

export function Verifier() {
  const p = pages.verifier;
  const [saisie, setSaisie] = useState("");
  const [reponse, setReponse] = useState<Reponse | null>(null);
  const [erreur, setErreur] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  const idErreur = useId();

  const lancer = (phrase: string) => {
    const r = verifier(phrase);
    setReponse(r);
    return r;
  };

  // Phrase transmise par le bloc de l'accueil.
  useEffect(() => {
    const phrase = reprendrePhrase();
    if (phrase) {
      setSaisie(phrase);
      lancer(phrase);
    }
  }, []);

  const surEnvoi = (e: FormEvent) => {
    e.preventDefault();
    const phrase = saisie.trim();
    if (!phrase) {
      setErreur(t.erreurVide);
      setReponse(null);
      champ.current?.focus();
      return;
    }
    setErreur("");
    const r = lancer(phrase);
    // Une saisie qui ne contient qu'un nom de candidat mène à sa fiche.
    if (r.fiche) window.location.hash = liens.fiche(r.fiche);
  };

  const choisir = (phrase: string) => {
    setSaisie(phrase);
    setErreur("");
    lancer(phrase);
  };

  return (
    <div className="conteneur-lecture">
      <TetePage surtitre={p.surtitre} titre={p.titre} intro={p.intro} />

      <form role="search" className={styles.formulaire} onSubmit={surEnvoi} noValidate>
        <label className={styles.champ}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className={styles.loupe}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className="visuellement-cache">{t.libelleChamp}</span>
          <input
            ref={champ}
            type="search"
            value={saisie}
            onChange={(e) => {
              setSaisie(e.target.value);
              setErreur("");
            }}
            autoComplete="off"
            placeholder={fiches[0]?.recherche.exempleSaisie}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? idErreur : undefined}
          />
        </label>
        {/* Bouton E2 « verre liquide », version fond clair (On m'a dit que, entrée 5). */}
        <button type="submit" className={styles.bouton}>
          {t.libelleBouton}
        </button>
      </form>

      {erreur && (
        <p id={idErreur} role="alert" className={styles.erreur}>
          {erreur}
        </p>
      )}

      <div className={styles.exemples}>
        <span>{t.libelleExemples}</span>
        {EXEMPLES.map((x) => (
          <button key={x} type="button" className={styles.exemple} onClick={() => choisir(x)}>
            {x}
          </button>
        ))}
      </div>

      <div aria-live="polite">{reponse && <ReponseVerification reponse={reponse} complete choisir={choisir} />}</div>
    </div>
  );
}
