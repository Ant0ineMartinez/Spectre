/*
  Évaluateur statique : lit les déclarations de données d'un script JavaScript sans l'exécuter.

  Pourquoi : les données des Fiches sont écrites en JavaScript (littéraux d'objets, gabarits,
  quelques lectures dans la page). Les exécuter ferait tourner tout le code de rendu de l'artefact.
  Ici, on parcourt l'arbre syntaxique et on n'évalue que des expressions de données. Toute
  construction inconnue arrête l'import avec sa position, plutôt que de produire une donnée fausse.
*/
import * as acorn from "acorn";
import { full } from "acorn-walk";

type Noeud = acorn.AnyNode;
export type Crochets = Record<string, unknown>;

export class ErreurEvaluation extends Error {}

const METHODES_AUTORISEES = new Set([
  "map", "join", "slice", "concat", "filter", "flat", "flatMap", "trim", "split",
  "querySelector", "querySelectorAll", "toUpperCase", "toLowerCase", "values",
]);

export class Evaluateur {
  private declarations = new Map<string, Noeud[]>();
  private cache = new Map<string, unknown>();
  private enCours = new Set<string>();

  constructor(private code: string, private crochets: Crochets = {}) {
    const programme = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
    full(programme, (n) => {
      if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init) {
        const liste = this.declarations.get(n.id.name) ?? [];
        liste.push(n.init as Noeud);
        this.declarations.set(n.id.name, liste);
      }
    });
  }

  /** Noms de toutes les déclarations trouvées (utile pour le diagnostic). */
  noms(): string[] {
    return [...this.declarations.keys()];
  }

  existe(nom: string): boolean {
    return this.declarations.has(nom);
  }

  /** Valeur d'une déclaration `const nom = …`, évaluée à la demande. */
  valeur(nom: string): unknown {
    if (this.cache.has(nom)) return this.cache.get(nom);
    const noeuds = this.declarations.get(nom);
    if (!noeuds) throw new ErreurEvaluation(`Déclaration introuvable : ${nom}`);
    if (noeuds.length > 1) throw new ErreurEvaluation(`Déclaration ambiguë (${noeuds.length} fois) : ${nom}`);
    if (this.enCours.has(nom)) throw new ErreurEvaluation(`Référence circulaire : ${nom}`);
    this.enCours.add(nom);
    const v = this.evaluer(noeuds[0], new Map());
    this.enCours.delete(nom);
    this.cache.set(nom, v);
    return v;
  }

  /** Évalue le nœud `init` d'une déclaration donnée par sa position (ex. le corps d'une IIFE). */
  evaluerNoeud(n: Noeud): unknown {
    return this.evaluer(n, new Map());
  }

  private erreur(n: Noeud, message: string): never {
    const extrait = this.code.slice(n.start, Math.min(n.end, n.start + 120)).replace(/\s+/g, " ");
    throw new ErreurEvaluation(`${message} (position ${n.start}) : ${extrait}`);
  }

  private evaluer(n: Noeud, portee: Map<string, unknown>): unknown {
    switch (n.type) {
      case "Literal":
        return n.value;

      case "TemplateLiteral": {
        let s = "";
        n.quasis.forEach((q, i) => {
          s += q.value.cooked ?? q.value.raw;
          if (i < n.expressions.length) s += String(this.evaluer(n.expressions[i] as Noeud, portee));
        });
        return s;
      }

      case "ArrayExpression": {
        const r: unknown[] = [];
        for (const el of n.elements) {
          if (!el) r.push(undefined);
          else if (el.type === "SpreadElement") r.push(...(this.evaluer(el.argument as Noeud, portee) as Iterable<unknown>));
          else r.push(this.evaluer(el as Noeud, portee));
        }
        return r;
      }

      case "ObjectExpression": {
        const o: Record<string, unknown> = {};
        for (const p of n.properties) {
          if (p.type === "SpreadElement") {
            Object.assign(o, this.evaluer(p.argument as Noeud, portee) ?? {});
            continue;
          }
          if (p.computed) this.erreur(p as Noeud, "Clé calculée non prise en charge");
          const cle =
            p.key.type === "Identifier" ? p.key.name : p.key.type === "Literal" ? String(p.key.value) : this.erreur(p as Noeud, "Clé inconnue");
          o[cle] = this.evaluer(p.value as Noeud, portee);
        }
        return o;
      }

      case "Identifier": {
        if (portee.has(n.name)) return portee.get(n.name);
        if (n.name in this.crochets) return this.crochets[n.name];
        if (n.name === "undefined") return undefined;
        return this.valeur(n.name);
      }

      case "MemberExpression": {
        const objet = this.evaluer(n.object as Noeud, portee) as Record<string, unknown> | null | undefined;
        const cle = n.computed
          ? String(this.evaluer(n.property as Noeud, portee))
          : n.property.type === "Identifier"
            ? n.property.name
            : this.erreur(n, "Propriété inconnue");
        if (objet == null) {
          if (n.optional) return undefined;
          this.erreur(n, `Accès à « ${cle} » sur une valeur vide`);
        }
        return objet[cle];
      }

      case "ChainExpression":
        return this.evaluer(n.expression as Noeud, portee);

      case "CallExpression": {
        const args = n.arguments.map((a) => {
          if (a.type === "SpreadElement") this.erreur(n, "Argument étalé non pris en charge");
          return this.evaluer(a as Noeud, portee);
        });
        if (n.callee.type === "Identifier") {
          const f = portee.get(n.callee.name) ?? this.crochets[n.callee.name];
          if (typeof f !== "function") this.erreur(n, `Fonction non autorisée : ${n.callee.name}`);
          return (f as (...a: unknown[]) => unknown)(...args);
        }
        if (n.callee.type === "MemberExpression" && !n.callee.computed && n.callee.property.type === "Identifier") {
          const methode = n.callee.property.name;
          if (!METHODES_AUTORISEES.has(methode)) this.erreur(n, `Méthode non autorisée : ${methode}`);
          const objet = this.evaluer(n.callee.object as Noeud, portee) as Record<string, (...a: unknown[]) => unknown>;
          if (objet == null || typeof objet[methode] !== "function") this.erreur(n, `Méthode absente : ${methode}`);
          return objet[methode](...args);
        }
        return this.erreur(n, "Appel non pris en charge");
      }

      case "ArrowFunctionExpression": {
        if (n.body.type === "BlockStatement") this.erreur(n, "Fonction à corps de bloc non prise en charge");
        const params = n.params.map((p) => (p.type === "Identifier" ? p.name : this.erreur(n, "Paramètre complexe")));
        return (...valeurs: unknown[]) => {
          const p2 = new Map(portee);
          params.forEach((nom, i) => p2.set(nom, valeurs[i]));
          return this.evaluer(n.body as Noeud, p2);
        };
      }

      case "LogicalExpression": {
        const g = this.evaluer(n.left as Noeud, portee);
        if (n.operator === "||") return g || this.evaluer(n.right as Noeud, portee);
        if (n.operator === "&&") return g && this.evaluer(n.right as Noeud, portee);
        return g ?? this.evaluer(n.right as Noeud, portee);
      }

      case "ConditionalExpression":
        return this.evaluer(n.test as Noeud, portee)
          ? this.evaluer(n.consequent as Noeud, portee)
          : this.evaluer(n.alternate as Noeud, portee);

      case "BinaryExpression": {
        const g = this.evaluer(n.left as Noeud, portee) as never;
        const d = this.evaluer(n.right as Noeud, portee) as never;
        switch (n.operator) {
          case "+": return (g as number) + (d as number);
          case "-": return (g as number) - (d as number);
          case "*": return (g as number) * (d as number);
          case "/": return (g as number) / (d as number);
          default: return this.erreur(n, `Opérateur non pris en charge : ${n.operator}`);
        }
      }

      case "UnaryExpression": {
        const v = this.evaluer(n.argument as Noeud, portee);
        if (n.operator === "-") return -(v as number);
        if (n.operator === "!") return !v;
        return this.erreur(n, `Opérateur non pris en charge : ${n.operator}`);
      }

      case "NewExpression": {
        if (n.callee.type === "Identifier" && n.callee.name === "Set") {
          const args = n.arguments.map((a) => this.evaluer(a as Noeud, portee));
          return new Set(args[0] as Iterable<unknown>);
        }
        return this.erreur(n, "Construction « new » non prise en charge");
      }

      case "ParenthesizedExpression":
        return this.evaluer(n.expression as Noeud, portee);

      default:
        return this.erreur(n, `Construction non prise en charge : ${n.type}`);
    }
  }
}

/** Trouve `window.NOM = (() => { … return {…} })()` et évalue l'objet retourné. */
export function evaluerIIFE(code: string, nomGlobal: string, crochets: Crochets = {}): Record<string, unknown> {
  const programme = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
  let retour: Noeud | null = null;
  full(programme, (n) => {
    if (
      n.type === "AssignmentExpression" &&
      n.left.type === "MemberExpression" &&
      n.left.property.type === "Identifier" &&
      n.left.property.name === nomGlobal &&
      n.right.type === "CallExpression" &&
      n.right.callee.type === "ArrowFunctionExpression" &&
      n.right.callee.body.type === "BlockStatement"
    ) {
      const corps = n.right.callee.body.body;
      const r = corps.find((s) => s.type === "ReturnStatement");
      if (r && r.type === "ReturnStatement" && r.argument) retour = r.argument as Noeud;
    }
  });
  if (!retour) throw new ErreurEvaluation(`window.${nomGlobal} = (() => {…})() introuvable`);
  const ev = new Evaluateur(code, crochets);
  return ev.evaluerNoeud(retour) as Record<string, unknown>;
}
