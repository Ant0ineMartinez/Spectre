# Spectre Politique

Outil d'utilité publique pour comparer les candidats à la présidentielle 2027 : programme, votes, déclarations, affaires. Tout est sourcé, tout est comparable, sans score ni vainqueur.

Version 1 : site statique qui tourne en local. Aucune mise en ligne.

## Lancer le site sur ton ordinateur

### 1. Installer Node.js (une seule fois)

1. Va sur https://nodejs.org et télécharge la version **LTS** (22 ou plus récente).
2. Lance l'installateur et accepte les options par défaut.
3. Vérifie dans le Terminal : `node -v` doit afficher `v22…` ou plus.

### 2. Récupérer le code (une seule fois)

```bash
git clone https://github.com/Ant0ineMartinez/Spectre.git
cd Spectre
npm install
```

### 3. Lancer

```bash
npm run dev
```

Puis ouvre http://localhost:3000. Le site se met à jour tout seul quand un fichier change. `Ctrl + C` dans le Terminal pour l'arrêter.

### Mettre à jour

```bash
git pull
npm install
npm run dev
```

## Les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | Lance le site en local sur http://localhost:3000. |
| `npm run build` | Produit le site complet, statique, dans `out/`. |
| `npm run lint` | Vérifie les types TypeScript. |
| `npm run import:fiches` | Régénère les données des fiches depuis l'artefact Fiches (voir plus bas). |
| `npm run controle:donnees` | Liste les faits sans source ou sans niveau de preuve. |

## Organisation

```
app/            Les pages (une route par dossier)
  (sombre)/     L'accueil, en ambiance sombre
  (claire)/     Les pages intérieures, en ambiance claire
  fonts/        Polices servies en local (Source Serif 4, Inter)
components/     Les briques d'interface, sans aucun texte éditorial
data/           Toutes les données et tous les textes du site
lib/            Types, libellés, recherche « On m'a dit que »
scripts/        Import des fiches et contrôle des données
styles/         tokens.css : toutes les couleurs, polices et mesures
public/         Fichiers servis tels quels (photos des candidats)
```

**Changer une couleur ou une police** : `styles/tokens.css` (et `app/fonts.ts` pour remplacer le fichier de police).

**Changer un texte du site** : `data/site.ts`.

## Règles de neutralité

- La disposition des orbites de l'accueil est tirée au sort à chaque visite.
- Les côtés du Face-à-face suivent l'ordre alphabétique des noms de famille.
- Le critère de sélection est affiché ; aucun score, aucun vainqueur.
- Chaque fait porte sa source et son niveau de preuve.
- Une page qui montre des données fictives affiche le bandeau « Données fictives ».
- `data/site.ts` → `sondages.afficherCritere` masque le critère « en tête des sondages » (loi du 19 juillet 1977).

## Coordination

Les décisions sont prises dans les conversations du projet claude.ai « Spectre Politique » et consignées dans leurs docs (`claude/decisions-*.md`). L'avancement du code est suivi dans `claude/journal-dev.md`.
