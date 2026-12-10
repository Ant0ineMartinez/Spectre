/*
  Batterie de tests de « On m'a dit que » (claude/decisions-on-m-a-dit-que.md, entrée 9 et Annexe B).
  À rejouer à chaque changement de lib/verifier.ts ou des données : `npm run test:verifier`.

  Deux passes :
  - « en l'état » : questions fréquentes telles que publiées (au 10 décembre, les 6 réponses Europe de
    l'Annexe C) ; pour une question encore non vérifiée, statut attendu = colonne « Simulation » ;
  - « questions validées » : toutes les questions fréquentes traitées comme validées, pour vérifier
    les cas `verifiee` des brouillons (JLM-T2, RG-T1, RG-T4, EP-T1, EP-T4, DL-T1).
  Les cas marqués « dev » ne sont pas dans l'Annexe B : ils couvrent l'entrée 12 (Annexe C, Attal et
  Retailleau sans fiche).
*/
import { questionsFrequentes } from "@/data/verifier/faq";
import { toutesSources } from "@/data/verifier/sources";
import { publiable, verifier } from "@/lib/verifier";
import type { Reponse, Statut } from "@/lib/types-verifier";

type Cas = {
  id: string;
  phrase: string;
  /** Statut attendu quand la question fréquente est validée (colonne « Statut attendu »). */
  statut: Statut;
  /** Statut attendu en l'état, si différent (colonne « Simulation »). */
  statutEnLetat?: Statut;
  /** Question fréquente attendue (passe « questions validées »). */
  question?: string;
  /** Titres (extraits) qui doivent figurer dans les résultats ; `enTete` : le premier doit être en tête. */
  attendus?: string[];
  enTete?: boolean;
  /** Seuls résultats admis (le cas dit « … seul »). */
  seul?: boolean;
  /** Questions proposées à égalité, sans verdict, dans cet ordre (passe « questions validées »). */
  egalite?: string[];
  /** Interdits : genres (« Justice »…), extraits de titre, ids de question fréquente, ou fiche (« fiche:le-pen »). */
  interdits?: string[];
  /** Phrase réduite au nom d'un candidat sans fiche (entrée 12). */
  sansFiche?: string;
  /** Contrôle des questions à égalité dès la passe « en l'état » (questions déjà publiées). */
  enLetatAussi?: boolean;
  /** Aucun résultat des fiches admis. */
  aucunResultat?: boolean;
};

const RIPOSTE = "Argument et réponse";

const CAS: Cas[] = [
  { id: "LP-T1", phrase: "Le Pen veut sortir de l’UE", statut: "verifiee", question: "LP-EU", attendus: ["référendum sur le Frexit"], seul: true },
  { id: "LP-T2", phrase: "Le Pen veut la TVA à 5,5 % sur l’énergie", statut: "elements", attendus: ["TVA à 5,5 %"], enTete: true, interdits: ["Justice", RIPOSTE] },
  { id: "LP-T3", phrase: "Le Pen veut sortir de l’euro", statut: "rien", interdits: ["LP-EU"] },
  { id: "LP-T4", phrase: "Le Pen et les assistants parlementaires", statut: "elements", attendus: ["Assistants parlementaires européens du FN"], interdits: [RIPOSTE] },
  { id: "JLM-T1", phrase: "Mélenchon veut sortir de l’UE", statut: "verifiee", question: "JLM-EU", interdits: ["Justice", "Équipe et relations", "Sortie de l’OTAN"] },
  { id: "JLM-T2", phrase: "Mélenchon veut sortir de l’OTAN", statut: "verifiee", statutEnLetat: "elements", question: "JLM-2", attendus: ["Sortie de l’OTAN"], seul: true },
  { id: "JLM-T3", phrase: "Mélenchon veut rétablir l’ISF", statut: "elements", attendus: ["ISF, 14 tranches, héritage plafonné"], interdits: ["Justice"] },
  { id: "JLM-T4", phrase: "Mélenchon condamné pour rébellion", statut: "elements", attendus: ["Rébellion lors de la perquisition de 2018"], interdits: ["diffamation", "injure", "JLM-3", "Russie et Ukraine"] },
  { id: "RG-T1", phrase: "Glucksmann veut régulariser les sans-papiers", statut: "verifiee", statutEnLetat: "elements", question: "RG-2", attendus: ["Régulariser les travailleurs sans papiers"], seul: true, interdits: [RIPOSTE] },
  { id: "RG-T2", phrase: "Glucksmann veut sortir du nucléaire", statut: "elements", attendus: ["Garder le nucléaire, doubler les renouvelables"], interdits: ["Justice"] },
  { id: "RG-T3", phrase: "Glucksmann veut supprimer le bac", statut: "rien" },
  { id: "RG-T4", phrase: "Glucksmann a travaillé pour un dictateur", statut: "verifiee", statutEnLetat: "elements", question: "RG-4", attendus: ["Géorgie"], seul: true },
  { id: "EP-T1", phrase: "Philippe veut la retraite à 65 ans", statut: "verifiee", statutEnLetat: "elements", question: "EP-1", attendus: ["Retraite à 65 ans et 45 annuités"], enTete: true },
  { id: "EP-T2", phrase: "Philippe veut supprimer les 35 heures", statut: "elements", attendus: ["Sortir des 35 heures"], interdits: ["Justice"] },
  { id: "EP-T3", phrase: "Philippe a été mis en examen", statut: "elements", attendus: ["Agglomération du Havre"], interdits: [RIPOSTE, "EP-3"] },
  { id: "EP-T4", phrase: "Philippe a acheté une villa en Sicile", statut: "verifiee", statutEnLetat: "elements", question: "EP-4", attendus: ["en Sicile"], seul: true },
  { id: "DL-T1", phrase: "Lisnard veut privatiser la Sécurité sociale", statut: "verifiee", statutEnLetat: "elements", question: "DL-2", attendus: ["Sécurité sociale mise en concurrence"], seul: true },
  { id: "DL-T2", phrase: "Lisnard veut supprimer la carte scolaire", statut: "elements", attendus: ["fin de la carte scolaire"], interdits: ["Justice"] },
  { id: "DL-T3", phrase: "Lisnard a voté contre la réforme des retraites", statut: "rien", interdits: ["DL-1"] },
  // Décision d'Antoine (9 décembre) : sans nom de candidat, plusieurs questions → aucun verdict, toutes à égalité.
  { id: "SANS-NOM", phrase: "Retraite à 60 ans", statut: "elements", egalite: ["LP-1", "JLM-1"] },
  { id: "DL-T4", phrase: "Lisnard et le RN", statut: "elements", attendus: ["Éric Ciotti et la frontière avec le RN"], interdits: ["fiche:le-pen", RIPOSTE] },
  // dev · entrée 12 : Annexe C et candidats sans fiche.
  { id: "ATT-D1", phrase: "Attal veut une Europe fédérale", statut: "verifiee", question: "ATT-EU", aucunResultat: true },
  { id: "BR-D1", phrase: "Retailleau veut sortir de l’Europe", statut: "verifiee", question: "BR-EU", aucunResultat: true },
  { id: "BR-D2", phrase: "Retailleau veut la retraite à 65 ans", statut: "rien", aucunResultat: true, interdits: ["EP-1", "DL-1"] },
  { id: "BR-D3", phrase: "Retailleau", statut: "rien", sansFiche: "retailleau", aucunResultat: true },
  { id: "RG-D1", phrase: "Glucksmann veut un emprunt européen de 500 milliards pour la défense", statut: "verifiee", question: "RG-EU" },
  { id: "DL-D1", phrase: "Lisnard veut sortir de la CEDH", statut: "verifiee", question: "DL-EU" },
  { id: "SANS-NOM-EU", phrase: "Sortir de l’UE", statut: "elements", statutEnLetat: "elements", egalite: ["LP-EU", "JLM-EU", "BR-EU"], enLetatAussi: true },
  { id: "DL-D2", phrase: "Lisnard veut sortir de l’UE", statut: "rien", interdits: ["DL-EU"] },
];

const sansAccents = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "'").replace(/\s+/g, " ").toLowerCase();
const contient = (a: string, b: string) => sansAccents(a).includes(sansAccents(b));

function controler(c: Cas, r: Reponse, validees: boolean): string[] {
  const erreurs: string[] = [];
  const attendu = validees ? c.statut : (c.statutEnLetat ?? c.statut);
  if (r.statut !== attendu) erreurs.push(`statut ${r.statut} au lieu de ${attendu}`);
  if (c.sansFiche && r.sansFiche !== c.sansFiche) erreurs.push(`candidat sans fiche ${r.sansFiche ?? "absent"} au lieu de ${c.sansFiche}`);
  if (r.fiche && !c.sansFiche && c.phrase.split(" ").length === 1) erreurs.push(`mène à une fiche : ${r.fiche}`);
  if (c.aucunResultat && r.resultats.length) erreurs.push(`résultats inattendus : ${r.resultats.map((x) => x.titre).join(" | ")}`);
  if ((validees || c.enLetatAussi) && c.egalite) {
    if (r.verdict) erreurs.push(`verdict affiché (${r.verdict}) alors que plusieurs questions correspondent`);
    if ((r.autresQuestions ?? []).join(",") !== c.egalite.join(",")) erreurs.push(`questions à égalité : ${r.autresQuestions?.join(",") ?? "aucune"} au lieu de ${c.egalite.join(",")}`);
  }
  if ((validees || c.statutEnLetat === undefined) && c.question && r.question !== c.question) erreurs.push(`question ${r.question ?? "aucune"} au lieu de ${c.question}`);
  const titres = r.resultats.map((x) => x.titre);
  for (const a of c.attendus ?? []) if (!titres.some((t) => contient(t, a))) erreurs.push(`attendu absent : « ${a} »`);
  if (c.enTete && c.attendus?.[0] && !(titres[0] && contient(titres[0], c.attendus[0]))) erreurs.push(`« ${c.attendus[0]} » n'est pas en tête`);
  if (c.seul && r.resultats.length > (c.attendus?.length ?? 0)) erreurs.push(`résultats en trop : ${titres.filter((t) => !c.attendus?.some((a) => contient(t, a))).join(" | ")}`);
  for (const i of c.interdits ?? []) {
    if (/^[A-Z]+-[A-Z0-9]+$/.test(i)) {
      if (r.question === i || r.autresQuestions?.includes(i)) erreurs.push(`question interdite : ${i}`);
    } else if (i.startsWith("fiche:")) {
      const slug = i.slice(6);
      if (r.resultats.some((x) => x.candidat.slug === slug)) erreurs.push(`élément interdit de la fiche ${slug}`);
    } else {
      const fautif = r.resultats.find((x) => x.genre === i || contient(x.titre, i));
      if (fautif) erreurs.push(`interdit présent : « ${i} » (${fautif.genre} : ${fautif.titre})`);
    }
  }
  if (r.statut === "rien" && r.resultats.length) erreurs.push("statut « rien » avec des résultats");
  return erreurs;
}

function passe(validees: boolean): number {
  console.log(`\n── Passe « ${validees ? "questions validées" : "en l'état"} » ──`);
  let echecs = 0;
  for (const c of CAS) {
    const r = verifier(c.phrase, { toutesValidees: validees });
    const erreurs = controler(c, r, validees);
    if (erreurs.length) echecs++;
    console.log(`${erreurs.length ? "ÉCHEC" : "ok   "}  ${c.id.padEnd(7)} ${c.phrase}`);
    for (const e of erreurs) console.log(`         ↳ ${e}`);
    if (process.argv.includes("--detail")) for (const x of r.resultats) console.log(`         · ${x.genre} : ${x.titre} (${x.score})`);
  }
  return echecs;
}

const validees = questionsFrequentes.filter(publiable);
console.log(`Questions fréquentes publiables (vérifiées par l'agent indépendant) : ${validees.length} sur ${questionsFrequentes.length} (${validees.map((q) => q.id).join(", ")}).`);
// Entrée 12 : une question marquée validée sans vérification publiable est une erreur de données.
const incompletes = questionsFrequentes.filter((q) => q.validee && !publiable(q)).map((q) => q.id);
if (incompletes.length) console.log(`ÉCHEC  validées sans vérification publiable : ${incompletes.join(", ")}`);
// Chaque renvoi [n] doit désigner une source existante.
const renvois = questionsFrequentes.flatMap((q) => [
  ...q.sources.filter((k) => !toutesSources[k]).map((k) => `${q.id} : source inconnue ${k}`),
  ...q.reponse.flatMap((p) => p.sources.filter((n) => n < 1 || n > q.sources.length).map((n) => `${q.id} : renvoi [${n}] hors liste`)),
]);
for (const e of renvois) console.log(`ÉCHEC  ${e}`);
if (renvois.length) incompletes.push("renvois");
const echecs = passe(false) + passe(true) + (incompletes.length ? 1 : 0);
console.log(echecs ? `\n${echecs} échec(s).` : "\nTous les cas passent.");
process.exit(echecs ? 1 : 0);
