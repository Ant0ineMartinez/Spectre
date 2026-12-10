/*
  Import des fiches candidats depuis l'artefact Fiches.

  Usage :
    1. Copier la dernière version de l'artefact dans sources/fiches/
       (index.html, data/candidats.js, img/*). L'agent dev le fait avec l'outil artefacts.
    2. npm run import:fiches -- --version <version de l'artefact>

  Le script lit les données sans exécuter le code de l'artefact, les traduit dans le modèle
  du site (lib/types.ts) et régénère data/fiches/ et public/candidats/.
  Un champ inconnu arrête l'import : une nouvelle donnée n'est jamais perdue en silence.
*/
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type {
  Affaire, Alliance, ApportRelation, Candidat, ChiffreAnnonce, CleSource, Declaration, DonneesRecherche,
  EvaluationChiffree, Evaluateur, FactCheck, ProgrammeChiffre, Synthese,
  GraviteVigilance, GroupeInfluences, Mesure, NiveauPreuve, Photo, Relation, Riposte, SensVote,
  Source, TypeInfluence, Vote, VoteDetaille,
} from "../lib/types";
import { typographier } from "../lib/typographie";
import { lireFiches, type Brut, type LectureFiches } from "./lib/lecture-fiches";

const DOSSIER_SOURCE = "sources/fiches";
const DOSSIER_DONNEES = "data/fiches";
const DOSSIER_PHOTOS = "public/candidats";

const argVersion = process.argv.indexOf("--version");
const versionArtefact = argVersion > 0 ? process.argv[argVersion + 1] : "inconnue";

/* ── Contrôles ─────────────────────────────────────────────── */

class ErreurImport extends Error {}

function verifierCles(objet: Brut, connues: string[], ou: string) {
  const inconnues = Object.keys(objet).filter((k) => !connues.includes(k));
  if (inconnues.length) {
    throw new ErreurImport(
      `Champ inconnu dans ${ou} : ${inconnues.join(", ")}. Ajouter ce champ à lib/types.ts et à scripts/import-fiches.ts.`,
    );
  }
}

function code<T extends string>(table: Record<string, T>, valeur: unknown, ou: string): T {
  const v = table[String(valeur)];
  if (!v) throw new ErreurImport(`Code inconnu « ${String(valeur)} » dans ${ou}. Codes connus : ${Object.keys(table).join(", ")}.`);
  return v;
}

const texte = (v: unknown, ou: string): string => {
  if (typeof v !== "string") throw new ErreurImport(`Texte attendu dans ${ou}, reçu ${typeof v}`);
  return typographier(v.trim());
};
const texteOpt = (v: unknown, ou: string) => (v == null || v === "" ? undefined : texte(v, ou));
const textes = (v: unknown, ou: string) => (Array.isArray(v) ? v.map((x, i) => texte(x, `${ou}[${i}]`)) : undefined);
const cles = (v: unknown): CleSource[] => (Array.isArray(v) ? v.map(String) : []);

const NIVEAUX: Record<string, NiveauPreuve> = { g: "etabli", y: "discute", r: "accusation" };
const SENS: Record<string, SensVote> = { p: "pour", c: "contre", d: "divise" };
const TYPES: Record<string, TypeInfluence> = { ally: "alliance", money: "argent", idea: "idees", dist: "distance" };
const APPORTS: Record<string, ApportRelation> = { el: "electorat", ar: "argent", id: "idees", in: "international", ap: "appareil" };
const GRAVITES: Record<string, GraviteVigilance> = { c: "condamnation", p: "procedure", a: "plainte", x: "sans-suite" };

const sansAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const slugifier = (s: string) => sansAccents(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* ── Traduction des tableaux ───────────────────────────────── */

const PROGRAMMES: Record<string, ProgrammeChiffre> = { "2022": "2022", "2024": "2024", "2027": "2027" };
let THEMES: Record<string, string> = {};
let EVALUATEURS: Record<string, unknown> = {};

const nombre = (v: unknown, ou: string): number => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new ErreurImport(`Nombre attendu dans ${ou}, reçu ${JSON.stringify(v)}`);
  return v;
};
const nombreOpt = (v: unknown, ou: string) => (v == null ? undefined : nombre(v, ou));
const dateIso = (v: unknown, ou: string): string => {
  const d = String(v ?? "");
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(d)) throw new ErreurImport(`Date AAAA[-MM[-JJ]] attendue dans ${ou}, reçu « ${d} »`);
  return d;
};
const theme = (v: unknown, ou: string): string => {
  if (!THEMES[String(v)]) throw new ErreurImport(`Thème inconnu « ${String(v)} » dans ${ou}. Thèmes : ${Object.keys(THEMES).join(", ")}.`);
  return String(v);
};

/** `ann` ou `eco` : coût ou économie annoncés. */
function chiffreAnnonce(c: Brut, ou: string): ChiffreAnnonce {
  verifierCles(c, ["v", "vApprox", "u", "portee", "auteur", "date", "dateApprox", "prog", "s"], ou);
  return {
    valeur: nombre(c.v, `${ou}.v`),
    approx: c.vApprox ? true : undefined,
    unite: texte(c.u, ou),
    portee: texte(c.portee, ou),
    auteur: texte(c.auteur, ou),
    date: dateIso(c.date, `${ou}.date`),
    dateApprox: c.dateApprox ? true : undefined,
    programme: code(PROGRAMMES, c.prog, `${ou}.prog`),
    sources: cles(c.s),
  };
}

function evaluationChiffree(e: Brut, ou: string): EvaluationChiffree {
  verifierCles(e, ["v", "vApprox", "min", "max", "u", "portee", "ev", "date", "prog", "s"], ou);
  if (!EVALUATEURS[String(e.ev)]) throw new ErreurImport(`Évaluateur inconnu « ${String(e.ev)} » dans ${ou}.`);
  return {
    valeur: nombre(e.v, `${ou}.v`),
    approx: e.vApprox ? true : undefined,
    min: nombreOpt(e.min, `${ou}.min`),
    max: nombreOpt(e.max, `${ou}.max`),
    unite: texte(e.u, ou),
    portee: texte(e.portee, ou),
    evaluateur: String(e.ev),
    date: dateIso(e.date, `${ou}.date`),
    programme: code(PROGRAMMES, e.prog, `${ou}.prog`),
    sources: cles(e.s),
  };
}

function mesure(m: Brut, ou: string): Mesure {
  verifierCles(m, ["id", "th", "t", "l", "f", "b", "p", "r", "j", "ctx", "pv", "analyse", "ann", "eco", "eva", "verif", "ok", "ko", "s"], ou);
  const pv = m.pv as Brut | undefined;
  const analyse = m.analyse as Brut | undefined;
  if (pv) verifierCles(pv, ["a", "x", "n"], `${ou}.pv`);
  if (analyse) verifierCles(analyse, ["r", "v", "d"], `${ou}.analyse`);
  if (m.ann && m.eco) throw new ErreurImport(`${ou} : « ann » et « eco » à la fois (l'économie se met à la place du coût).`);
  if (typeof m.id !== "string" || !m.id) throw new ErreurImport(`Identifiant « id » manquant dans ${ou}`);
  return {
    id: m.id,
    theme: theme(m.th, `${ou}.th`),
    titre: texte(m.t, ou),
    niveau: code(NIVEAUX, m.l, ou),
    chiffre: texteOpt(m.f, ou),
    coutAnnonce: m.ann ? chiffreAnnonce(m.ann as Brut, `${ou}.ann`) : undefined,
    economieAnnoncee: m.eco ? chiffreAnnonce(m.eco as Brut, `${ou}.eco`) : undefined,
    evaluations: Array.isArray(m.eva) ? (m.eva as Brut[]).map((e, i) => evaluationChiffree(e, `${ou}.eva[${i}]`)) : undefined,
    verifie: m.verif == null ? undefined : dateIso(m.verif, `${ou}.verif`),
    resume: texte(m.b, ou),
    proposition: texte(m.p, ou),
    reproche: texte(m.r, ou),
    verdictJuridique: texteOpt(m.j, ou),
    contexte: texteOpt(m.ctx, ou),
    pointDeVue: pv ? { auteur: texte(pv.a, ou), texte: texte(pv.x, ou), nuance: texteOpt(pv.n, ou) } : undefined,
    impactEconomique: analyse
      ? {
          retombees: texte(analyse.r, ou),
          viable: { verdict: texte((analyse.v as unknown[])[0], ou), texte: texte((analyse.v as unknown[])[1], ou) },
          souhaitable: texte(analyse.d, ou),
        }
      : undefined,
    consensus: textes(m.ok, ou),
    discute: textes(m.ko, ou),
    sources: cles(m.s),
  };
}

function affaire(c: Brut, ou: string): Affaire {
  verifierCles(c, ["w", "t", "l", "st", "ev", "s"], ou);
  return {
    personne: String(c.w),
    titre: texte(c.t, ou),
    niveau: code(NIVEAUX, c.l, ou),
    statut: texte(c.st, ou),
    etapes: (c.ev as unknown[][]).map(([d, x]) => ({ date: texte(d, ou), texte: texte(x, ou) })),
    sources: cles(c.s),
  };
}

function alliance(a: Brut, ou: string): Alliance {
  verifierCles(a, ["t", "l", "f", "r", "ok", "ko", "s"], ou);
  return {
    titre: texte(a.t, ou),
    niveau: code(NIVEAUX, a.l, ou),
    chiffre: texteOpt(a.f, ou),
    texte: texte(a.r, ou),
    consensus: textes(a.ok, ou),
    discute: textes(a.ko, ou),
    sources: cles(a.s),
  };
}

function voteDetaille(v: Brut, ou: string): VoteDetaille {
  verifierCles(v, ["t", "l", "sub", "f", "r", "ok", "ko", "s"], ou);
  return {
    titre: texte(v.t, ou),
    niveau: code(NIVEAUX, v.l, ou),
    contexte: texte(v.sub, ou),
    position: texte(v.f, ou),
    texte: texte(v.r, ou),
    consensus: textes(v.ok, ou),
    discute: textes(v.ko, ou),
    sources: cles(v.s),
  };
}

function vote(v: Brut, ou: string): Vote {
  verifierCles(v, ["th", "d", "t", "v", "x", "s", "ecart"], ou);
  const [sens, libelle, detail] = v.v as unknown[];
  const ecart = v.ecart as Brut | undefined;
  if (ecart) verifierCles(ecart, ["mesure", "x"], `${ou}.ecart`);
  return {
    theme: theme(v.th, `${ou}.th`),
    ecart: ecart ? { mesure: String(ecart.mesure), texte: texte(ecart.x, `${ou}.ecart`) } : undefined,
    date: texte(v.d, ou),
    texte: texte(v.t, ou),
    sens: code(SENS, sens, ou),
    libelle: texte(libelle, ou),
    detail: texteOpt(detail, ou) ?? "",
    lecture: texte(v.x, ou),
    sources: cles(v.s),
  };
}

function factCheck(f: Brut, ou: string): FactCheck {
  verifierCles(f, ["c", "v", "d", "x", "s"], ou);
  return { affirmation: texte(f.c, ou), verdict: texte(f.v, ou), date: texte(f.d, ou), explication: texte(f.x, ou), sources: cles(f.s) };
}

function declaration(d: Brut, ou: string): Declaration {
  verifierCles(d, ["w", "d", "c", "v", "src", "u"], ou);
  return {
    personne: String(d.w),
    date: texte(d.d, ou),
    citation: texte(d.c, ou),
    verdict: texte(d.v, ou),
    verificateur: texte(d.src, ou),
    url: String(d.u),
  };
}

function groupeInfluences(g: Brut, ou: string): GroupeInfluences {
  verifierCles(g, ["k", "h", "n"], ou);
  return {
    zone: String(g.k),
    titre: texte(g.h, ou),
    liens: (g.n as Brut[]).map((n, i) => {
      const o = `${ou}.n[${i}]`;
      verifierCles(n, ["t", "ty", "l", "w", "x", "s"], o);
      const poids = Number(n.w);
      if (![1, 2, 3].includes(poids)) throw new ErreurImport(`Poids invalide dans ${o} : ${n.w}`);
      return {
        nom: texte(n.t, o),
        type: code(TYPES, n.ty, o),
        niveau: code(NIVEAUX, n.l, o),
        poids: poids as 1 | 2 | 3,
        texte: texte(n.x, o),
        sources: cles(n.s),
      };
    }),
  };
}

function riposte(r: unknown, ou: string): Riposte {
  if (!Array.isArray(r) || r.length !== 2) throw new ErreurImport(`Paire [argument, réponse] attendue dans ${ou}`);
  return { argument: texte(r[0], ou), reponse: texte(r[1], ou) };
}

function relation(t: Brut, ou: string): Relation {
  verifierCles(t, ["c", "n", "r", "ty", "li", "xp", "vg", "rep", "s"], ou);
  const cercle = Number(t.c);
  if (![1, 2, 3].includes(cercle)) throw new ErreurImport(`Cercle invalide dans ${ou} : ${t.c}`);
  const xp = t.xp as Brut | undefined;
  if (xp) verifierCles(xp, ["a", "x"], `${ou}.xp`);
  return {
    cercle: cercle as 1 | 2 | 3,
    nom: texte(t.n, ou),
    role: texte(t.r, ou),
    apport: code(APPORTS, t.ty, ou),
    lien: texte(t.li, ou),
    expert: xp ? { auteur: texte(xp.a, ou), texte: texte(xp.x, ou) } : undefined,
    vigilance: (t.vg as unknown[][]).map(([g, l, d, x], i) => ({
      gravite: code(GRAVITES, g, `${ou}.vg[${i}]`),
      libelle: texte(l, ou),
      date: texteOpt(d, ou) ?? "",
      texte: texte(x, ou),
    })),
    reponse: texteOpt(t.rep, ou),
    sources: cles(t.s),
  };
}

/* ── Photos ────────────────────────────────────────────────── */

function lirePhotos(photos: unknown, ou: string): Photo[] {
  if (!Array.isArray(photos) || !photos.length) throw new ErreurImport(`Aucune photo dans ${ou}`);
  return photos.map((p: Brut) => {
    verifierCles(p, ["src", "alt"], `${ou}.photos`);
    const alt = String(p.alt ?? "");
    if (!alt) throw new ErreurImport(`Photo sans texte alternatif dans ${ou}`);
    const chemin = join(DOSSIER_SOURCE, String(p.src));
    if (!existsSync(chemin)) throw new ErreurImport(`Photo absente : ${chemin} (télécharger le dossier img/ de l'artefact)`);
    const fichier = `${slugifier(alt)}.jpg`;
    copyFileSync(chemin, join(DOSSIER_PHOTOS, fichier));
    // Chemin relatif : le site est publié comme un artefact, qui ne charge ses fichiers que par chemin relatif.
    return { fichier: `candidats/${fichier}`, alt: typographier(alt) };
  });
}

/* ── Candidat complet ──────────────────────────────────────── */

const CHAMPS_CANDIDAT = [
  "k", "pn", "libelle", "candidat", "qualite", "parti", "partiCourt", "pm", "photos", "h1", "lede", "note", "noteSrc",
  "team", "prog", "cases", "ally", "votes", "vtbl", "fc", "said", "neb", "rip",
  "plede", "jlede", "alede", "nlede", "vlede", "dlede", "flede", "vth", "vu", "vk", "rth", "ph", "ex", "kw",
  "wn", "wl", "people", "extra", "tandem", "alu", "fcu", "fcs", "jo", "synthese",
];

/** « Son programme en bref » (Fiches, entrée 10). */
function synthese(s: Brut, idsMesures: string[], ou: string): Synthese {
  verifierCles(s, ["intro", "verif", "points"], ou);
  return {
    intro: texte(s.intro, `${ou}.intro`),
    verifie: dateIso(s.verif, `${ou}.verif`),
    points: (s.points as Brut[]).map((p, i) => {
      const o = `${ou}.points[${i}]`;
      verifierCles(p, ["th", "t", "x", "s", "mesure"], o);
      if (p.mesure != null && !idsMesures.includes(String(p.mesure)))
        throw new ErreurImport(`${o} : mesure « ${String(p.mesure)} » absente du programme.`);
      return {
        theme: theme(p.th, `${o}.th`),
        titre: texte(p.t, o),
        texte: texte(p.x, o),
        sources: cles(p.s),
        mesure: p.mesure == null ? undefined : String(p.mesure),
      };
    }),
  };
}

function candidat(c: Brut, lecture: LectureFiches): Candidat {
  const cle = String(c.k);
  const ou = `candidat ${cle}`;
  verifierCles(c, CHAMPS_CANDIDAT, ou);
  const slug = lecture.slugs[cle];
  if (!slug) throw new ErreurImport(`Pas de slug pour ${cle} (table SLUG de l'artefact)`);
  const nomCourt = texte(c.pn, ou);
  const parti = texte(c.parti, ou);
  const wn = c.wn as Record<string, string>;
  const wl = c.wl as Record<string, string>;
  const liste = <T>(nom: string, f: (x: never, ou: string) => T) =>
    ((c[nom] ?? []) as never[]).map((x, i) => f(x, `${ou}.${nom}[${i}]`));

  return {
    cle,
    slug,
    nomCourt,
    nomAffiche: texte(c.libelle, ou),
    nomTri: sansAccents(nomCourt.split("/")[0]).trim().toLowerCase(),
    candidat: texte(c.candidat, ou),
    qualite: texteOpt(c.qualite, ou),
    parti,
    partiCourt: texteOpt(c.partiCourt, ou) ?? parti,
    premierMinistre: texte(c.pm, ou),
    photos: lirePhotos(c.photos, ou),
    titre: texte(c.h1, ou),
    chapeau: texte(c.lede, ou),
    chapeaux: {
      programme: texte(c.plede, ou),
      justice: texte(c.jlede, ou),
      alliances: texte(c.alede, ou),
      influences: texte(c.nlede, ou),
      votes: texte(c.vlede, ou),
      declarations: texte(c.dlede, ou),
      factchecks: texte(c.flede, ou),
    },
    libelles: {
      colonneVote: texte(c.vth, ou),
      tuileVotes: texteOpt(c.vu, ou),
      typeVote: texteOpt(c.vk, ou),
      colonneRiposte: texte(c.rth, ou),
      tuileEquipe: texte(c.tandem, ou),
      tuileAlliances: texte(c.alu, ou),
      tuileFactchecks: texte(c.fcu, ou),
      sousTitreFactchecks: texte(c.fcs, ou),
      tuileJustice: texte(c.jo, ou),
    },
    recherche: {
      exempleSaisie: texte(c.ph, ou),
      exemples: (c.ex as unknown[]).map((x) => texte(x, ou)),
      motsCles: texte(c.kw, ou),
      noms: lecture.noms[cle] ?? [],
    },
    personnes: Object.keys(wn).map((k) => ({ cle: k, nom: typographier(wn[k]), nomCourt: wl[k] ? typographier(wl[k]) : undefined })),
    personnesJustice: (c.people as string[][]).map(([, k]) => k),
    noteJustice: { texte: texte(c.note, ou), sources: cles(c.noteSrc) },
    sourcesSupplementaires: cles(c.extra),
    synthese: c.synthese ? synthese(c.synthese as Brut, (c.prog as Brut[]).map((m) => String(m.id)), `${ou}.synthese`) : undefined,
    programme: liste("prog", mesure),
    justice: liste("cases", affaire),
    alliances: liste("ally", alliance),
    votesDetailles: liste("votes", voteDetaille),
    votes: liste("vtbl", vote),
    factchecks: liste("fc", factCheck),
    declarations: liste("said", declaration),
    influences: liste("neb", groupeInfluences),
    riposte: liste("rip", riposte),
    equipe: liste("team", relation),
  };
}

/* ── Écriture des fichiers ─────────────────────────────────── */

const ENTETE = (quoi: string) =>
  `/*\n  ${quoi}\n  Fichier généré par \`npm run import:fiches\` depuis l'artefact Fiches (version ${versionArtefact}).\n  Ne pas modifier à la main : la prochaine importation l'écraserait.\n*/\n`;

const nomVariable = (slug: string) => slug.replace(/-(\w)/g, (_, l: string) => l.toUpperCase());

function ecrire() {
  const lecture = lireFiches(DOSSIER_SOURCE);
  THEMES = lecture.themes;
  EVALUATEURS = lecture.evaluateurs;

  rmSync(join(DOSSIER_DONNEES, "candidats"), { recursive: true, force: true });
  mkdirSync(join(DOSSIER_DONNEES, "candidats"), { recursive: true });
  mkdirSync(DOSSIER_PHOTOS, { recursive: true });
  for (const f of readdirSync(DOSSIER_PHOTOS)) if (f.endsWith(".jpg")) rmSync(join(DOSSIER_PHOTOS, f));

  const inconnus = lecture.ordre.filter((k) => !lecture.candidats[k]);
  if (inconnus.length) throw new ErreurImport(`Candidats de « ordre » sans données : ${inconnus.join(", ")}`);
  const candidats = lecture.ordre.map((k) => candidat(lecture.candidats[k], lecture));

  for (const c of candidats) {
    writeFileSync(
      join(DOSSIER_DONNEES, "candidats", `${c.slug}.ts`),
      `${ENTETE(`Fiche ${c.nomAffiche}.`)}import type { Candidat } from "@/lib/types";\n\nexport const ${nomVariable(c.slug)}: Candidat = ${JSON.stringify(c, null, 2)};\n`,
    );
  }

  const sources: Record<CleSource, Source> = {};
  for (const [k, s] of Object.entries(lecture.sources)) {
    sources[k] = { titre: typographier(s.n), url: s.u, nature: typographier(s.o) };
  }
  writeFileSync(
    join(DOSSIER_DONNEES, "sources.ts"),
    `${ENTETE("Toutes les sources citées dans les fiches, par clé.")}import type { CleSource, Source } from "@/lib/types";\n\nexport const sources: Record<CleSource, Source> = ${JSON.stringify(sources, null, 2)};\n`,
  );

  // Thèmes et évaluateurs (Fiches, entrée 8).
  const evaluateurs: Record<string, Evaluateur> = {};
  for (const [k, e] of Object.entries(lecture.evaluateurs)) {
    verifierCles(e, ["n", "court", "nature", "orientation", "detail", "s"], `evaluateurs.${k}`);
    evaluateurs[k] = {
      nom: texte(e.n, k), court: texte(e.court, k), nature: texte(e.nature, k),
      orientation: texte(e.orientation, k), detail: texte(e.detail, k), sources: cles(e.s),
    };
  }
  const themes = Object.fromEntries(Object.entries(lecture.themes).map(([k, v]) => [k, typographier(v)]));
  writeFileSync(
    join(DOSSIER_DONNEES, "referentiels.ts"),
    `${ENTETE("Thèmes et évaluateurs des fiches (tables `themes` et `evaluateurs`).")}import type { Evaluateur } from "@/lib/types";

/** Clés provisoires, en attendant le doc Thèmes. */
export const themes: Record<string, string> = ${JSON.stringify(themes, null, 2)};

export const evaluateurs: Record<string, Evaluateur> = ${JSON.stringify(evaluateurs, null, 2)};
`,
  );

  const recherche: DonneesRecherche = {
    synonymes: lecture.synonymes,
    motsVides: lecture.motsVides,
    nomsGeneriques: lecture.nomsExtra,
  };
  writeFileSync(
    join(DOSSIER_DONNEES, "recherche.ts"),
    `${ENTETE("Synonymes et mots vides de la recherche « On m'a dit que », repris de l'artefact Fiches.")}import type { DonneesRecherche } from "@/lib/types";\n\nexport const recherche: DonneesRecherche = ${JSON.stringify(recherche, null, 2)};\n`,
  );

  const imports = candidats.map((c) => `import { ${nomVariable(c.slug)} } from "./candidats/${c.slug}";`).join("\n");
  writeFileSync(
    join(DOSSIER_DONNEES, "index.ts"),
    `${ENTETE("Liste des fiches, dans l'ordre de l'artefact.")}import type { Candidat } from "@/lib/types";\n${imports}\n\nexport const fiches: Candidat[] = [${candidats.map((c) => nomVariable(c.slug)).join(", ")}];\n\nexport const importFiches = ${JSON.stringify({ versionArtefact, dateDonnees: lecture.maj, dateImport: new Date().toISOString().slice(0, 10) })};\n\n/** Fiches annoncées, pas encore rédigées. */\nexport const fichesAVenir: { candidat: string; partiCourt: string }[] = ${JSON.stringify(lecture.avenir.map((a) => ({ candidat: typographier(a.candidat), partiCourt: typographier(a.partiCourt) })))};\n`,
  );

  console.log(`Import terminé (artefact ${versionArtefact}, données au ${lecture.maj}) :`);
  for (const c of candidats) {
    console.log(
      `  ${c.nomAffiche.padEnd(20)} ${c.programme.length} mesures · ${c.justice.length} affaires · ${c.alliances.length} alliances · ${c.votes.length + c.votesDetailles.length} votes · ${c.declarations.length} déclarations · ${c.factchecks.length} fact-checks · ${c.equipe.length} relations · ${c.photos.length} photo(s)`,
    );
  }
  console.log(`  ${Object.keys(sources).length} sources`);
}

try {
  ecrire();
} catch (e) {
  console.error(`\nImport interrompu : ${(e as Error).message}\n`);
  process.exit(1);
}
