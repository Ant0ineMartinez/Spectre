import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { blocVerifier as t } from "@/data/accueil";
import { memoriserPhrase } from "@/lib/phrase-en-attente";
import { liens } from "@/lib/routes";
import { verifier } from "@/lib/verifier";
import type { Reponse } from "@/lib/types-verifier";
import { ReponseVerification } from "@/components/verifier/ReponseVerification";
import styles from "./BlocVerifier.module.css";

/** Délai avant la recherche pendant la frappe, comme dans l'artefact Fiches. */
const DELAI_FRAPPE = 250;
const LONGUEUR_MIN = 3;

type Etat = Reponse | null;

export function BlocVerifier() {
  const [saisie, setSaisie] = useState("");
  const [etat, setEtat] = useState<Etat>(null);
  const [erreur, setErreur] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  const minuterie = useRef<ReturnType<typeof setTimeout>>(undefined);
  const idErreur = useId();
  const idTitre = useId();

  const lancer = (phrase: string) => {
    const reponse = verifier(phrase);
    setEtat(reponse);
    return reponse;
  };

  useEffect(() => () => clearTimeout(minuterie.current), []);

  const surFrappe = (valeur: string) => {
    setSaisie(valeur);
    setErreur("");
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => {
      if (valeur.trim().length >= LONGUEUR_MIN) lancer(valeur);
      else setEtat(null);
    }, DELAI_FRAPPE);
  };

  const surEnvoi = (e: FormEvent) => {
    e.preventDefault();
    clearTimeout(minuterie.current);
    const phrase = saisie.trim();
    if (!phrase) {
      setErreur(t.erreurVide);
      setEtat(null);
      champ.current?.focus();
      return;
    }
    // Une saisie qui ne contient qu'un nom de candidat mène à sa fiche.
    const reponse = lancer(phrase);
    if (reponse.fiche) window.location.hash = liens.fiche(reponse.fiche);
  };

  const choisirExemple = (exemple: string) => {
    clearTimeout(minuterie.current);
    setSaisie(exemple);
    setErreur("");
    lancer(exemple);
  };

  return (
    <section className={styles.bloc} aria-labelledby={idTitre}>
      <h2 id={idTitre} className={styles.titre}>
        {t.titre}
      </h2>
      <p className={styles.intro}>{t.intro}</p>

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
            onChange={(e) => surFrappe(e.target.value)}
            autoComplete="off"
            placeholder={t.exempleSaisie}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? idErreur : undefined}
          />
        </label>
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
        {t.exemples.map((x) => (
          <button key={x} type="button" className={styles.exemple} onClick={() => choisirExemple(x)}>
            {x}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {etat && (
          <>
            {/* Statut en tête (entrée 3) ; plus de mention en bas des résultats. */}
            <ReponseVerification reponse={etat} choisir={choisirExemple} />
            {!etat.fiche ? (
              <div className={styles.suite}>
                <a href={liens.verifier} className={styles.lienComplet} onClick={() => memoriserPhrase(etat.phrase)}>
                  {t.lienComplet}
                </a>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
