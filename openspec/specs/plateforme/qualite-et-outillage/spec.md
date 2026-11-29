# plateforme/qualite-et-outillage Specification

## Purpose

Cette capacité définit l'outillage de préparation automatique du poste de développement (`make prepare` / `make preparer`) via Homebrew ainsi que le contrôle automatisé de la qualité et du style du code JavaScript et CSS via le linter autonome Biome (`biome.json`, `make lint`, `make formater`, `make verifier`) sans `package.json` ni `node_modules`.

## Requirements

### Requirement: Préparation automatique des outils requis via make prepare et Homebrew
La commande `make prepare` (ainsi que son alias `make preparer`) SHALL vérifier la présence de Homebrew (`brew`) dans le `PATH`, tester l'existence de chaque binaire requis par le projet (`git`, `python3`, `openspec`, `biome`, `gh`), exécuter automatiquement `brew install <formule>` pour tout outil manquant et afficher un bilan de l'état de l'environnement.

#### Scenario: Tous les outils requis sont déjà installés
- **WHEN** l'utilisateur exécute `make prepare` sur un poste où `git`, `python3`, `openspec`, `biome` et `gh` sont déjà présents dans le `PATH`
- **THEN** la commande affiche la version détectée de chaque outil sans relancer d'installation Homebrew et se termine avec un code de retour `0`

#### Scenario: Installation automatique d'un outil manquant via Homebrew
- **WHEN** l'utilisateur exécute `make prepare` alors que le binaire `biome` (ou un autre outil requis) est absent du `PATH` et que `brew` est disponible
- **THEN** la commande lance automatiquement `brew install biome`, vérifie que le binaire est désormais accessible et affiche le succès de la préparation

#### Scenario: Absence de Homebrew lorsqu'un outil requis est manquant
- **WHEN** un outil requis est absent du `PATH` et que `brew` n'est pas installé sur la machine
- **THEN** `make prepare` affiche un message d'erreur explicite indiquant la commande d'installation de Homebrew et s'arrête avec un code de retour non nul

### Requirement: Linter et formateur autonome Biome sans dépendance npm locale
Le projet SHALL configurer le linter et formateur autonome Biome via un fichier unique `biome.json` à la racine (sans créer de `package.json` ni de `node_modules`) contrôlant les fichiers `js/**/*.js` et `css/**/*.css` selon les conventions du projet (indentation à 2 espaces, guillemets simples en JS, points-virgules obligatoires et reconnaissance des variables globales chargées par CDN).

#### Scenario: Vérification du code conforme avec make lint
- **WHEN** l'utilisateur exécute `make lint` sur le dépôt
- **THEN** Biome analyse en lecture seule les fichiers `js/` et `css/` sans rapporter d'erreur sur les variables globales CDN (`html2canvas`, `google`, `PizZip`, `docxtemplater`, `JSZip`, `saveAs`) et se termine avec le code `0`

#### Scenario: Détection d'une anomalie de syntaxe ou de variable inutilisée par make lint
- **WHEN** un fichier JavaScript sous `js/` comporte une erreur de syntaxe ou enfreint une règle active du linter
- **THEN** `make lint` affiche le fichier, la ligne et le diagnostic correspondant et retourne un code d'erreur non nul

#### Scenario: Formatage automatique du code avec make formater
- **WHEN** l'utilisateur exécute `make formater`
- **THEN** Biome applique automatiquement aux fichiers `js/` et `css/` l'indentation à 2 espaces, les guillemets simples et les points-virgules obligatoires définis dans `biome.json`

### Requirement: Intégration du contrôle de qualité Biome dans make verifier
La commande `make verifier` SHALL contrôler à la fois la structure des fichiers essentiels du dépôt (`index.html`, `css/style.css`, `js/app.js`, `biome.json`, `.git`, `.sessions`) et la conformité du code source via Biome.

#### Scenario: Exécution complète de make verifier
- **WHEN** l'utilisateur exécute `make verifier` dans un environnement disposant de `biome`
- **THEN** la commande vérifie la présence des fichiers requis, exécute le contrôle Biome sur `js/` et `css/`, et échoue avec un code non nul si une anomalie structurelle ou de lint est détectée
