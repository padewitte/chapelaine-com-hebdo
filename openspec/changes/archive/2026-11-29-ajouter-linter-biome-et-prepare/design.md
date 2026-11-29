# Design

## Context

Voir `proposal.md` pour la motivation. Super Chapelaine interdit formellement `package.json` et `node_modules` (`AGENTS.md`) et s'appuie déjà sur Homebrew et un `Makefile` à la racine pour orchestrer le serveur local (`python3 -m http.server`) et la validation OpenSpec (`openspec`).

## Goals / Non-Goals

**Goals:**
- Fournir une commande unique `make prepare` (et son alias français `make preparer`) qui teste chaque outil CLI requis (`git`, `python3`, `openspec`, `biome`, `gh`) et exécute automatiquement `brew install <outil>` lorsqu'un binaire manque.
- Configurer **Biome** (`biome.json`) comme linter et formateur autonome pour `js/**/*.js` et `css/**/*.css`, aligné sur les conventions du projet (2 espaces, guillemets simples, points-virgules obligatoires, globals CDN).
- Exposer `make lint` et `make formater` dans le `Makefile` et intégrer le contrôle Biome dans `make verifier`.
- Ajuster si nécessaire les règles de `biome.json` et le code existant pour que `make lint` et `make verifier` passent sans erreur ni régression fonctionnelle.

**Non-Goals:**
- Introduire `package.json`, `node_modules` ou un gestionnaire de paquets Node.js.
- Modifier la logique métier des modules applicatifs (`com-hebdo`, `attestation`, `frais-km`).

## Decisions

### 1. Choix de Biome (`brew install biome`) comme binaire autonome
- **Justification** : Biome est distribué sous forme d'un binaire natif unique en Rust via Homebrew (`brew install biome`), ne requiert ni Node.js ni `node_modules`, couvre à la fois JavaScript ES6+ et CSS natif, et s'exécute en quelques millisecondes.
- **Alternatives écartées** :
  - *ESLint + Prettier + Stylelint* : nécessitent `package.json` et `node_modules`, en contradiction avec `AGENTS.md`.
  - *Oxlint* : ne gère ni le CSS ni les règles de style (indentation 2 espaces, guillemets simples, points-virgules).

### 2. Conception de la cible `make prepare` (et alias `make preparer`)
La cible `prepare` dans `Makefile` parcourt la liste des outils nécessaires au cycle de vie complet du projet :
- `git` (formule Homebrew `git`) : gestion de version et worktrees
- `python3` (formule Homebrew `python3`) : serveur HTTP de développement (`make servir`)
- `openspec` (formule Homebrew `openspec`) : workflow Spec-Driven Development (`make openspec-verifier`)
- `biome` (formule Homebrew `biome`) : linter et formateur JS/CSS (`make lint`, `make formater`, `make verifier`)
- `gh` (formule Homebrew `gh`) : création et suivi des Pull Requests GitHub

Pour chaque binaire :
1. Si `command -v <binaire> >/dev/null 2>&1` réussit → affiche `✅ <binaire> déjà installé`.
2. Sinon :
   - Vérifie que `command -v brew >/dev/null 2>&1` est disponible (sinon affiche l'erreur et la commande d'installation de Homebrew puis quitte avec `exit 1`).
   - Exécute `brew install <formule>` et vérifie que l'installation a réussi.

### 3. Calibration de `biome.json` pour le code existant du projet
- **Formatage** : `indentStyle: "space"`, `indentWidth: 2`, `lineWidth: 120`, `javascript.formatter.quoteStyle: "single"`, `javascript.formatter.semicolons: "always"`.
- **Variables globales CDN** : déclaration dans `javascript.globals` de `html2canvas`, `google`, `PizZip`, `docxtemplater`, `JSZip`, `saveAs`.
- **Règles de lint** : activation des règles recommandées (`recommended: true`) pour détecter les vrais bugs (variables non déclarées, code mort, erreurs de syntaxe) tout en adaptant les règles purement cosmétiques qui entreraient en conflit avec le style idiomatique existant du projet (par exemple l'usage de `innerHTML` dans une SPA Vanilla JS sans framework ou `forEach`).

## Risks / Trade-offs

- **[Risque] Différences de version du schéma `biome.json` selon la version installée par Homebrew** → Ne pas verrouiller une URL `$schema` incompatible ou utiliser la commande `biome` sans dépendre d'une version mineure figée, et tester directement avec la version installée par `brew install biome`.
- **[Risque] Exécution de `make verifier` sur une machine où `biome` n'est pas encore installé** → Si `biome` est absent lors de `make verifier`, afficher un message clair invitant à exécuter `make prepare` et incrémenter le compteur d'erreurs.
