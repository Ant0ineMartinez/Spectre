/*
  Chiffres structurés d'une mesure (Fiches, entrées 8 et 9) : chiffre principal, légende et détail.
  Même logique que l'artefact Fiches (fonctions `fig` et `chif`) : une évaluation d'un autre programme
  que celui du chiffre annoncé n'est jamais mise en face de lui, elle est citée à part.
*/
import { evaluateurs } from "@/data/fiches/referentiels";
import { datePartielle } from "./format";
import type { ChiffreAnnonce, CleSource, EvaluationChiffree, Mesure } from "./types";

const nf = (v: number) => String(v).replace(".", ",");
const valeur = (x: { valeur: number; approx?: boolean }) => `${x.approx ? "≈ " : ""}${nf(x.valeur)}`;
const uniteCourte = (u: string) => u.replace(" par an", " / an");
const liste = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} et ${a[a.length - 1]}` : (a[0] ?? ""));
const fourchette = (l: EvaluationChiffree[]) => {
  const v = l.map((x) => x.valeur);
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  return lo === hi ? nf(lo) : `${nf(lo)} à ${nf(hi)}`;
};
const nomCourt = (e: EvaluationChiffree) => evaluateurs[e.evaluateur]?.court ?? e.evaluateur;
const uniques = <T,>(a: T[]) => [...new Set(a)];

/** Chiffre principal et légende, ou null si la mesure n'a ni chiffre annoncé ni évaluation. */
export function chiffrePrincipal(m: Mesure): { principal: string; legende: string } | null {
  const a = m.coutAnnonce ?? m.economieAnnoncee;
  const e = m.evaluations ?? [];
  if (!a && !e.length) return null;
  if (a) {
    const meme = e.filter((x) => x.programme === a.programme);
    const anciens = e.filter((x) => x.programme !== a.programme);
    const legende = [`${m.economieAnnoncee ? "Économie annoncée" : "Coût annoncé"}${a.portee ? ` : ${a.portee}` : ""} (programme ${a.programme})`];
    if (!meme.length) legende.push(`aucune évaluation indépendante du programme ${a.programme}`);
    if (anciens.length)
      legende.push(
        `programme ${liste(uniques(anciens.map((x) => x.programme)).sort())} : ${fourchette(anciens)} ${anciens[0].unite} (${liste(uniques(anciens.map(nomCourt)))})`,
      );
    return {
      principal: `${valeur(a)} ${uniteCourte(a.unite)}${meme.length ? ` → ${fourchette(meme)} ${uniteCourte(meme[0].unite)}` : ""}`,
      legende: legende.join(" · "),
    };
  }
  const progs = uniques(e.map((x) => x.programme)).sort();
  return {
    principal: `${fourchette(e)} ${uniteCourte(e[0].unite)}`,
    legende: `Évalué, programme${progs.length > 1 ? "s" : ""} ${liste(progs)} (${liste(uniques(e.map(nomCourt)))}) ; aucun chiffrage du candidat`,
  };
}

export type LigneChiffre = {
  genre: "Coût annoncé" | "Économie annoncée" | "Évaluation";
  texte: string;
  auteur: string;
  date: string;
  programme: string;
  sources: CleSource[];
};

/** Lignes du bloc repliable « Les chiffres ». */
export function lignesChiffres(m: Mesure): LigneChiffre[] {
  const ligne = (genre: LigneChiffre["genre"], x: ChiffreAnnonce | EvaluationChiffree): LigneChiffre => {
    const ev = "evaluateur" in x ? evaluateurs[x.evaluateur] : undefined;
    const bornes = "min" in x && x.min != null && x.max != null ? ` (fourchette de ${nf(x.min)} à ${nf(x.max)})` : "";
    return {
      genre,
      texte: `${valeur(x)} ${x.unite}${bornes}${x.portee ? `, ${x.portee}` : ""}.`,
      auteur: ev ? `${ev.nom}, orientation ${ev.orientation.toLowerCase()}` : "auteur" in x ? x.auteur : "",
      date: `${"dateApprox" in x && x.dateApprox ? "vers " : ""}${datePartielle(x.date)}`,
      programme: x.programme,
      sources: x.sources,
    };
  };
  return [
    ...(m.coutAnnonce ? [ligne("Coût annoncé", m.coutAnnonce)] : []),
    ...(m.economieAnnoncee ? [ligne("Économie annoncée", m.economieAnnoncee)] : []),
    ...(m.evaluations ?? []).map((x) => ligne("Évaluation", x)),
  ];
}

/** Sources des chiffres d'une mesure (à ajouter à la liste des sources de la fiche). */
export const sourcesDesChiffres = (m: Mesure): CleSource[] =>
  [m.coutAnnonce, m.economieAnnoncee, ...(m.evaluations ?? [])].flatMap((x) => x?.sources ?? []);
