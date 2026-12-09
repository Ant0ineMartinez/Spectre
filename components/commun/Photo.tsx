import { useState, type ReactNode } from "react";

type Props = {
  src: string | null | undefined;
  alt?: string;
  /** Affiché à la place de la photo si elle manque ou ne se charge pas. */
  repli: ReactNode;
  className?: string;
  width?: number;
  height?: number;
};

/**
 * Photo d'un candidat. Les photos ne sont pas versionnées (dépôt public, droits non vérifiés) :
 * sur une copie du dépôt sans photos, le repli s'affiche à la place.
 */
export function Photo({ src, alt = "", repli, className, width, height }: Props) {
  const [echec, setEchec] = useState(false);
  if (!src || echec) return <>{repli}</>;
  return <img src={src} alt={alt} className={className} width={width} height={height} onError={() => setEchec(true)} />;
}
