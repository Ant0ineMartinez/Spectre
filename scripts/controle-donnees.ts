/*
  Contrôle de la règle de neutralité « chaque fait porte sa source et son niveau de preuve ».
  Usage : npm run controle:donnees   (ajouter --strict pour échouer s'il reste un manque)
  Le niveau de preuve est garanti par les types ; ce script vérifie les sources et les photos.
*/
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fiches } from "../data/fiches";
import { sources } from "../data/fiches/sources";
import type { CleSource } from "../lib/types";

type Manque = { candidat: string; ou: string; probleme: string };
const manques: Manque[] = [];

for (const c of fiches) {
  const signaler = (ou: string, probleme: string) => manques.push({ candidat: c.nomAffiche, ou, probleme });
  const verifier = (ou: string, cles: CleSource[]) => {
    if (!cles.length) signaler(ou, "aucune source");
    for (const k of cles) if (!sources[k]) signaler(ou, `source inconnue « ${k} »`);
  };

  c.programme.forEach((m) => verifier(`Programme · ${m.titre}`, m.sources));
  c.justice.forEach((a) => verifier(`Justice · ${a.titre}`, a.sources));
  c.alliances.forEach((a) => verifier(`Alliances · ${a.titre}`, a.sources));
  c.votesDetailles.forEach((v) => verifier(`Votes · ${v.titre}`, v.sources));
  c.votes.forEach((v) => verifier(`Votes · ${v.texte}`, v.sources));
  c.factchecks.forEach((f) => verifier(`Fact-checks · ${f.affirmation.slice(0, 60)}`, f.sources));
  c.influences.forEach((g) => g.liens.forEach((l) => verifier(`Influences · ${l.nom}`, l.sources)));
  c.equipe.forEach((r) => verifier(`Équipe · ${r.nom}`, r.sources));
  c.declarations.forEach((d) => {
    if (!d.url) signaler(`Déclarations · ${d.citation.slice(0, 60)}`, "pas de lien vers la vérification");
  });
  c.riposte.forEach((r) => signaler(`Riposte · ${r.argument.slice(0, 60)}`, "aucune source (l'artefact n'en prévoit pas pour cette section)"));
  [...c.noteJustice.sources, ...c.sourcesSupplementaires].forEach((k) => {
    if (!sources[k]) signaler("Sources supplémentaires", `source inconnue « ${k} »`);
  });
  c.photos.forEach((p) => {
    if (!existsSync(join("public", p.fichier))) signaler("Photos", `fichier absent ${p.fichier}`);
  });
}

if (!manques.length) {
  console.log("Aucun manque : chaque fait a au moins une source connue.");
} else {
  const parCandidat = new Map<string, Manque[]>();
  for (const m of manques) parCandidat.set(m.candidat, [...(parCandidat.get(m.candidat) ?? []), m]);
  console.log(`${manques.length} manque(s) :`);
  for (const [candidat, liste] of parCandidat) {
    console.log(`\n${candidat}`);
    for (const m of liste) console.log(`  - ${m.ou} : ${m.probleme}`);
  }
}

if (process.argv.includes("--strict") && manques.length) process.exit(1);
