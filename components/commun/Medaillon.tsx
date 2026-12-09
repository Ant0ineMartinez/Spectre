import { Photo } from "./Photo";
import styles from "./Medaillon.module.css";

type Props = {
  photo: string | null | undefined;
  /** Texte affiché quand la photo manque (initiales ou lettre). */
  repli: string;
  taille: number;
  /** Texte alternatif ; vide quand le nom est déjà donné à côté. */
  alt?: string;
  className?: string;
};

/** Photo ronde d'un candidat, avec repli sur ses initiales quand la photo n'est pas disponible. */
export function Medaillon({ photo, repli, taille, alt = "", className }: Props) {
  return (
    <span
      className={`${styles.medaillon} ${className ?? ""}`}
      style={{ width: taille, height: taille, fontSize: Math.round(taille * 0.34) }}
      aria-hidden={alt ? undefined : true}
    >
      <Photo src={photo} alt={alt} width={taille} height={taille} repli={<span>{repli}</span>} />
    </span>
  );
}
