/*
  Logique du Face-à-face (claude/decisions-face-a-face.md), reprise du prototype :
  candidats sélectionnables, côtés dans l'ordre alphabétique, échelle des coûts (haltère),
  compteur de points publiés, lectures de presse retenues.
*/
import { spectre } from "@/data/accueil";
import { fiches } from "@/data/fiches";
import { themesFaceAFace } from "@/data/face-a-face";
import { initiales } from "./format";
import type { CasePoint, Evaluation, LecturePresse, PointTheme } from "./types-face-a-face";

export type CandidatFaceAFace = {
  /** Slug de la fiche, ou nom pour un candidat sans fiche. */
  id: string;
  court: string;
  nom: string;
  parti: string;
  photo: string | null;
  initiales: string;
  /** Seuls les candidats qui ont une fiche sont sélectionnables. */
  fiche: boolean;
};

const nomDeFamille = (nom: string) => nom.split(" ").slice(1).join(" ") || nom;

/** Candidats du sélecteur, par ordre alphabétique du nom : ceux qui ont une fiche, puis les autres de l'accueil. */
export const candidatsFaceAFace: CandidatFaceAFace[] = [
  ...fiches.map((f) => ({
    id: f.slug,
    court: f.nomCourt || nomDeFamille(f.candidat),
    nom: f.candidat,
    parti: f.partiCourt || f.parti,
    photo: f.photos[0]?.fichier ?? null,
    initiales: initiales(f.candidat),
    fiche: true,
  })),
  ...spectre.enRetrait
    .filter((c) => !c.fiche || !fiches.some((f) => f.slug === c.fiche))
    .map((c) => ({
      id: c.nom,
      court: nomDeFamille(c.nom),
      nom: c.nom,
      parti: "",
      photo: c.photo ?? null,
      initiales: initiales(c.nom),
      fiche: false,
    })),
].sort((a, b) => a.court.localeCompare(b.court, "fr"));

/** Les deux candidats choisis, placés par ordre alphabétique du nom (jamais par ordre de clic). */
export function cotes(ids: string[]): [CandidatFaceAFace, CandidatFaceAFace] | null {
  const choisis = candidatsFaceAFace.filter((c) => c.fiche && ids.includes(c.id));
  return choisis.length === 2 ? [choisis[0], choisis[1]] : null;
}

/** Sélection après un clic : ajoute ou retire ; un troisième clic remplace le plus ancien. */
export function basculer(selection: string[], id: string): string[] {
  if (selection.includes(id)) return selection.filter((x) => x !== id);
  return selection.length < 2 ? [...selection, id] : [selection[1], id];
}

export const themesDisponibles = themesFaceAFace.map((t) => ({ ...t, disponible: t.points.length > 0 }));

/* ── Chiffres ── */

export const formaterMd = (n: number) => String(Math.round(n * 10) / 10).replace(".", ",");

/** Borne « ronde » de l'échelle (1, 2, 2,5, 5 ou 10 × puissance de 10). */
export function bornePropre(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

export const evaluationsTriees = (c?: CasePoint): Evaluation[] => (c ? [...c.eva].sort((a, b) => a.v - b.v) : []);

export type TexteEvaluation = { texte: string; detail: string };

/** Texte de l'évaluation : aucune, une seule, concordantes, ou fourchette avec ses deux extrémités. */
export function texteEvaluation(c: CasePoint, t: { pas: string; une: string; concordantes: (n: number) => string }): TexteEvaluation {
  const ev = evaluationsTriees(c);
  const qui = (e: Evaluation) => `${e.auteur}, ${e.date}`;
  if (!ev.length) return { texte: t.pas, detail: "" };
  const lo = ev[0];
  const hi = ev[ev.length - 1];
  if (ev.length === 1) return { texte: `${formaterMd(lo.v)} Md€ · ${t.une}`, detail: qui(lo) };
  if (lo.v === hi.v) return { texte: `${formaterMd(lo.v)} Md€ (${t.concordantes(ev.length)})`, detail: ev.map(qui).join(" ; ") };
  return { texte: `de ${formaterMd(lo.v)} à ${formaterMd(hi.v)} Md€`, detail: `Bas : ${qui(lo)} · Haut : ${qui(hi)}` };
}

/** Échelle commune aux deux candidats pour un point : coûts annoncés et évaluations (pas les économies). */
export function echelle(cases: (CasePoint | undefined)[]): { max: number; vide: boolean } {
  const valeurs = cases
    .filter((c): c is CasePoint => !!c && c.ann != null)
    .flatMap((c) => [c.ann!, ...evaluationsTriees(c).map((e) => e.v)]);
  return valeurs.length ? { max: bornePropre(Math.max(...valeurs)), vide: false } : { max: 1, vide: true };
}

export type Haltere = {
  annonce: number; // % de l'échelle
  trait: [number, number];
  fourchette?: [number, number];
  point?: number;
};

/** Position de l'haltère d'un candidat sur l'échelle (en %), ou null s'il n'a pas de coût annoncé. */
export function haltere(c: CasePoint | undefined, max: number): Haltere | null {
  if (!c || c.ann == null) return null;
  const pct = (v: number) => (v / max) * 100;
  const a = pct(c.ann);
  const ev = evaluationsTriees(c);
  if (!ev.length) return { annonce: a, trait: [a, a] };
  const lo = pct(ev[0].v);
  const hi = pct(ev[ev.length - 1].v);
  const trait: [number, number] = [Math.min(a, lo), Math.max(a, hi)];
  return hi - lo > 1.5 ? { annonce: a, trait, fourchette: [lo, hi] } : { annonce: a, trait, point: lo };
}

/** Lectures de presse retenues : au moins deux bords politiques différents, sinon rien. */
export function lecturesRetenues(c?: CasePoint): LecturePresse[] {
  const liste = c?.presse ?? [];
  return new Set(liste.map((l) => l.bord)).size >= 2 ? liste : [];
}

/** Nombre de points publiés pour un candidat dans un thème. */
export const pointsPublies = (points: PointTheme[], id: string) => points.filter((p) => !!p.cases[id]).length;
