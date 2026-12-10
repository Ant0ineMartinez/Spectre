/*
  Logique du Face-à-face (claude/decisions-face-a-face.md), reprise du prototype :
  candidats sélectionnables, côtés dans l'ordre alphabétique, échelle des coûts (haltère),
  compteur de points publiés, lectures de presse retenues.
  Les points sont construits à partir des fiches (Fiches, entrées 8 et 9) : une mesure par candidat
  et par thème (`th`), ses chiffres du programme comparé seulement, les votes du même thème.
*/
import { spectre } from "@/data/accueil";
import { fiches, importFiches } from "@/data/fiches";
import { evaluateurs, themes as libellesThemes } from "@/data/fiches/referentiels";
import { sources } from "@/data/fiches/sources";
import { reglagesFaceAFace as R, textesFaceAFace as T } from "@/data/face-a-face";
import { datePartielle, initiales, jourMois } from "./format";
import { liens } from "./routes";
import type { Candidat, ChiffreAnnonce, Mesure } from "./types";
import type { CasePoint, ChiffreFaceAFace, Evaluation, LecturePresse, PointTheme, ThemeFaceAFace } from "./types-face-a-face";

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

/* ── Points construits à partir des fiches ── */

const chiffre = (c: ChiffreAnnonce): ChiffreFaceAFace => ({
  valeur: c.valeur,
  unite: c.unite,
  note: `${c.portee} · ${c.auteur}, ${datePartielle(c.date)}`,
  sources: c.sources,
});

function actes(c: Candidat, theme: string, m: Mesure): Pick<CasePoint, "actes" | "ecart"> {
  const votes = c.votes.filter((v) => v.theme === theme);
  const lien = liens.fiche(c.slug, "votes");
  const contradiction = votes.find((v) => v.ecart?.mesure === m.id);
  const ecart = contradiction?.ecart ? { texte: contradiction.ecart.texte, sources: contradiction.sources } : undefined;
  if (!votes.length) {
    // Aucun vote du tout : le chapeau de l'onglet Votes de la fiche dit pourquoi (« jamais parlementaire »…).
    if (!c.votes.length) return { ecart, actes: { lignes: [], sources: [], lien, vide: c.chapeaux.votes || T.aucunVote } };
    return { ecart, actes: { libelle: c.libelles.colonneVote, lignes: [], sources: [], lien, vide: T.aucunVoteTheme } };
  }
  return {
    ecart,
    actes: {
      libelle: c.libelles.colonneVote,
      lignes: votes.map((v) => `${v.libelle} : ${v.texte} (${v.date})`),
      sources: [...new Set(votes.flatMap((v) => v.sources))],
      lien,
    },
  };
}

function casePoint(c: Candidat, m: Mesure): CasePoint {
  const prog = R.programme;
  const ann = m.coutAnnonce?.programme === prog ? m.coutAnnonce : undefined;
  const eco = m.economieAnnoncee?.programme === prog ? m.economieAnnoncee : undefined;
  const evaluations = m.evaluations ?? [];
  return {
    mesure: m.id,
    titre: m.titre,
    resume: m.resume,
    lien: liens.fiche(c.slug, "programme"),
    nombreSources: m.sources.length,
    ann: ann ? chiffre(ann) : undefined,
    eco: eco ? chiffre(eco) : undefined,
    eva: evaluations
      .filter((e) => e.programme === prog)
      .map((e) => {
        const ev = evaluateurs[e.evaluateur];
        return {
          v: e.valeur,
          auteur: ev ? `${ev.court} (orientation ${ev.orientation.toLowerCase()})` : e.evaluateur,
          date: datePartielle(e.date),
          source: e.sources[0],
        };
      }),
    autresProgrammes: [...new Set(evaluations.filter((e) => e.programme !== prog).map((e) => e.programme))].sort(),
    jur: m.verdictJuridique ?? T.jurAbsent,
    ...actes(c, m.theme, m),
    verifie: jourMois(m.verifie ?? importFiches.dateDonnees),
  };
}

/** Un point par thème : la mesure de ce thème dans chaque fiche (la première, s'il y en a plusieurs). */
function pointDuTheme(theme: string): PointTheme | null {
  const cases: Record<string, CasePoint> = {};
  for (const c of fiches) {
    const m = c.programme.find((x) => x.theme === theme);
    if (m) cases[c.slug] = casePoint(c, m);
  }
  if (!Object.keys(cases).length) return null;
  const titre = R.titresPoints[theme];
  return {
    id: theme,
    titre: titre ?? R.titreParDefaut,
    precision: titre ? undefined : T.precisionSujets,
    provisoire: true, // en attente de claude/decisions-themes.md
    cases,
  };
}

export const themesFaceAFace: ThemeFaceAFace[] = R.themes.map((id) => {
  const point = pointDuTheme(id);
  return { id, libelle: libellesThemes[id] ?? id, points: point ? [point] : [] };
});

/** Un thème n'est proposé que si tous les candidats comparables y ont une mesure (sinon « à venir »). */
export const themesDisponibles = themesFaceAFace.map((t) => ({
  ...t,
  disponible: t.points.length > 0 && fiches.every((c) => t.points.some((p) => !!p.cases[c.slug])),
}));

export const nomSource = (cle: string) => sources[cle]?.titre ?? cle;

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

/**
 * Échelle commune aux deux candidats pour un point : coûts annoncés et évaluations (pas les économies),
 * seulement s'ils ont la même unité.
 */
export function echelle(cases: (CasePoint | undefined)[]): { max: number; vide: boolean; unite?: string; unitesDifferentes: boolean } {
  const avecCout = cases.filter((c): c is CasePoint => !!c && c.ann != null);
  const unites = new Set(avecCout.map((c) => c.ann!.unite));
  if (unites.size > 1) return { max: 1, vide: true, unitesDifferentes: true };
  const valeurs = avecCout.flatMap((c) => [c.ann!.valeur, ...evaluationsTriees(c).map((e) => e.v)]);
  return valeurs.length
    ? { max: bornePropre(Math.max(...valeurs)), vide: false, unite: [...unites][0], unitesDifferentes: false }
    : { max: 1, vide: true, unitesDifferentes: false };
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
  const a = pct(c.ann.valeur);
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
