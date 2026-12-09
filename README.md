# Spectre Politique

Outil d'utilité publique pour comparer les candidats à la présidentielle 2027 : programme, votes, déclarations, affaires. Tout est sourcé, tout est comparable, sans score ni vainqueur.

## Voir le site

Le site est publié comme un **artefact claude.ai** : https://claude.ai/artifact/KtymJ21JKZDbEmk5ekDmdU

Rien à installer. Pour le partager, ouvrir l'artefact sur claude.ai et utiliser le bouton de partage. Le lien reste le même à chaque mise à jour.

## Mettre à jour le site

C'est le rôle de la conversation Dev du projet claude.ai « Spectre Politique » :

1. elle lit les journaux des docs de décisions (`claude/decisions-*.md`) ;
2. elle récupère la dernière version de l'artefact Fiches dans `sources/fiches/` et lance `npm run import:fiches -- --version <version>` ;
3. elle modifie le code, lance `npm run build` et republie le dossier `dist/` sur le même artefact.

## Travailler sur le code (facultatif)

Il faut Node.js 20.19 ou plus récent (version LTS sur https://nodejs.org).

```bash
git clone https://github.com/Ant0ineMartinez/Spectre.git
cd Spectre
npm install
npm run dev        # http://localhost:3000
```

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | Lance le site en local sur http://localhost:3000, mis à jour à chaque modification. |
| `npm run build` | Vérifie les types, puis produit le site complet dans `dist/` (ce qui est publié). |
| `npm run apercu` | Sert le contenu de `dist/` en local. |
| `npm run import:fiches` | Régénère les données des fiches depuis l'artefact Fiches. |
| `npm run controle:donnees` | Liste les faits sans source. |

## Organisation

```
index.html      Page unique du site (polices, métadonnées)
src/            Point d'entrée, navigation et pages
components/     Briques d'interface, sans aucun texte éditorial
data/           Toutes les données et tous les textes du site
  fiches/       Généré par l'import : ne pas modifier à la main
lib/            Types, libellés, navigation, recherche « On m'a dit que »
scripts/        Import des fiches et contrôle des données
styles/         tokens.css : toutes les couleurs, polices et mesures
public/         Fichiers copiés tels quels (photos des candidats)
```

- **Changer une couleur ou une police** : `styles/tokens.css` (et le lien Google Fonts dans `index.html`).
- **Changer un texte du site** : `data/site.ts` et `data/accueil.ts`.

### Pourquoi une seule page

Un artefact ne transmet que l'ancre de son adresse (`#candidats`, `#le-pen`) et refuse les fichiers dont le nom commence par `_`. Le site est donc une seule page dont les vues changent selon l'ancre. Une section de fiche s'écrit `#le-pen--programme`.

### Photos des candidats

Elles ne sont **pas versionnées** : le dépôt est public et les droits des photos de presse ne sont pas vérifiés. `npm run import:fiches` place celles des fiches dans `public/candidats/`. Celles des candidats en retrait de l'accueil (Attal, Retailleau) viennent de l'artefact vue macro et vont dans `public/accueil/`. Sans photo, le site affiche les initiales.

## Règles de neutralité

- La disposition des orbites de l'accueil est tirée au sort à chaque visite.
- Les côtés du Face-à-face suivent l'ordre alphabétique des noms de famille.
- Aucun score, aucun vainqueur. Sur l'accueil, la légende et le critère de sélection ont été retirés (décision d'Antoine, `claude/decisions-vue-macro.md`, entrée 10).
- Chaque fait porte sa source et son niveau de preuve.
- Une page qui montre des données fictives affiche le bandeau « Données fictives ».
