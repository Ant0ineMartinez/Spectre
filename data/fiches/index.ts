/*
  Liste des fiches, dans l'ordre de l'artefact.
  Fichier généré par `npm run import:fiches` depuis l'artefact Fiches (version 1796904830-7f46).
  Ne pas modifier à la main : la prochaine importation l'écraserait.
*/
import type { Candidat } from "@/lib/types";
import { lePen } from "./candidats/le-pen";
import { melenchon } from "./candidats/melenchon";
import { glucksmann } from "./candidats/glucksmann";
import { philippe } from "./candidats/philippe";
import { lisnard } from "./candidats/lisnard";

export const fiches: Candidat[] = [lePen, melenchon, glucksmann, philippe, lisnard];

export const importFiches = {"versionArtefact":"1796904830-7f46","dateDonnees":"2026-12-10","dateImport":"2026-12-10"};

/** Fiches annoncées, pas encore rédigées. */
export const fichesAVenir: { candidat: string; partiCourt: string }[] = [{"candidat":"Bruno Retailleau","partiCourt":"LR"},{"candidat":"Gabriel Attal","partiCourt":"Renaissance"}];
