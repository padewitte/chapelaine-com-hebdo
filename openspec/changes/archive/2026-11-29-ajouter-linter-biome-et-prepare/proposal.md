# Proposal

## Why

Le projet Super Chapelaine applique des conventions de code strictes (JavaScript Vanilla ES6+ sans `node_modules` ni `package.json`, indentation à 2 espaces, guillemets simples, points-virgules obligatoires) et repose sur plusieurs outils CLI autonomes (`openspec`, `biome`, `gh`, `python3`, `git`), mais ne dispose ni d'un linter automatisé pour contrôler ces règles ni d'une commande unique pour installer automatiquement les outils manquants sur un poste de développement. L'ajout du linter autonome **Biome** et d'une cible **`make prepare`** (installant automatiquement via Homebrew tout outil manquant) garantit un environnement reproductible en une commande et une qualité de code vérifiée systématiquement.

## What Changes

- **Nouvelle cible `make prepare` (et alias `make preparer`) dans le `Makefile`** :
  - Vérifie la disponibilité de Homebrew (`brew`) dans le `PATH`.
  - Teste la présence de chaque outil requis par le projet : `git`, `python3`, `openspec`, `biome` et `gh` (GitHub CLI).
  - Lance automatiquement `brew install <formule>` pour tout outil absent du `PATH`, puis affiche un récapitulatif des versions installées.
- **Intégration du linter et formateur autonome Biome (`biome.json`)** :
  - Configuration à la racine sans `package.json` ni `node_modules`, ciblant `js/**/*.js` et `css/**/*.css`.
  - Application des règles de style du projet : indentation 2 espaces, guillemets simples `'…'` en JS, points-virgules obligatoires, déclaration des variables globales chargées via CDN (`html2canvas`, `google`, `PizZip`, `docxtemplater`, `JSZip`, `saveAs`) et détection des erreurs de syntaxe ou variables inutilisées.
- **Nouvelles cibles `make lint`, `make formater` et enrichissement de `make verifier`** :
  - `make lint` : exécute `biome lint js/ css/` (et contrôle de syntaxe/formatage) en lecture seule.
  - `make formater` : applique automatiquement le formatage conforme aux conventions du projet (`biome format --write js/ css/`).
  - `make verifier` : intègre l'exécution du linter Biome en plus du contrôle de structure des fichiers.
- **Mise à jour de la documentation** (`AGENTS.md`, `README.md`, `docs/developpement.md`) pour documenter `make prepare`, `make lint` et `make formater`.

## Capabilities

### New Capabilities
- `plateforme/qualite-et-outillage`: préparation automatisée du poste de développement via `make prepare` (vérification et installation Homebrew des outils requis) et contrôle automatisé de la qualité et du style du code JS/CSS via le linter autonome Biome (`biome.json`, `make lint`, `make formater`, `make verifier`).

### Modified Capabilities

## Impact

- `Makefile` (ajout des cibles `prepare` / `preparer`, `lint`, `formater` et mise à jour de `verifier` et `help`)
- `biome.json` (nouveau fichier de configuration du linter et formateur autonome Biome)
- `js/**/*.js` & `css/style.css` (mise en conformité éventuelle si le linter détecte des écarts de formatage ou de règles)
- `AGENTS.md`, `README.md`, `docs/developpement.md` (documentation de `make prepare` et du linter Biome)
