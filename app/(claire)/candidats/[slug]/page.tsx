import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TetePage } from "@/components/commun/TetePage";
import { fiches } from "@/data/fiches";
import { pages } from "@/data/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return fiches.map((f) => ({ slug: f.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const fiche = fiches.find((f) => f.slug === slug);
  return { title: fiche ? fiche.nomAffiche : "Fiche introuvable" };
}

export default async function PageFiche({ params }: Params) {
  const { slug } = await params;
  const fiche = fiches.find((f) => f.slug === slug);
  if (!fiche) notFound();
  return (
    <div className="conteneur">
      <TetePage surtitre={fiche.parti} titre={fiche.titre} intro={fiche.chapeau} />
      <p className="en-construction">{pages.enConstruction} : fiche complète de {fiche.nomAffiche} (étape 3).</p>
    </div>
  );
}
