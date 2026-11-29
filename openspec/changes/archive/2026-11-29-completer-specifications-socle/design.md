# Design

## Context

Voir `proposal.md` pour la motivation. Le projet Super Chapelaine est une SPA Vanilla JS (ES Modules natifs, CSS natif, zéro backend, zéro bundler) structurée autour de `index.html`, `js/app.js` et de trois modules actifs (`js/com-hebdo/`, `js/attestation/`, `js/frais-km/`) plus un module réservé (`#module-assistance`). Jusqu'à présent, seules les évolutions récentes avaient donné lieu à des spécifications dans `openspec/specs/`, et le fichier `openspec/config.yaml` était resté à l'état de squelette commenté en anglais.

## Goals / Non-Goals

**Goals:**
- Établir une couverture 100 % des fonctionnalités présentes dans le code source au sein de `openspec/specs/` selon un découpage modulaire aligné sur `js/<module>/`.
- Garantir la conformité stricte de toutes les spécifications avec `openspec validate --all --strict` (descriptions de requirements $\le 500$ caractères, sections `## Purpose` explicites de plus de 50 caractères, scénarios `#### Scenario:` atomiques et vérifiables).
- Configurer `openspec/config.yaml` avec le `context` architectural et les `rules` par artefact pour que le CLI OpenSpec guide automatiquement tout futur agent IA ou développeur dans le respect des contraintes du projet (français intégral, Vanilla JS ES6+ sans build ni backend, conventions CSV GestHand, workflow par branche et PR).

**Non-Goals:**
- Modifier le comportement d'exécution du code applicatif existant (`index.html`, `js/**`, `css/**`), qui fait office de vérité terrain pour cette rétro-spécification.
- Spécifier de manière spéculative les fonctionnalités internes futures du module `#module-assistance` au-delà de son intégration actuelle dans la navigation SPA.

## Decisions

### 1. Découpage granulaire des capacités par domaine fonctionnel
Plutôt que de créer une spécification monolithique par module (qui deviendrait difficile à faire évoluer avec des deltas ciblés), chaque module est découpé en capacités cohésives à deux niveaux `<domaine>/<capacite>` :
- **`plateforme/navigation-spa`** : contrat d'intégration transverse (`index.html`, `js/app.js`) auquel tout nouveau module (comme `assistance`) devra se conformer.
- **`attestation/generation-attestations`** : chaîne complète du module d'attestations (`csv-licencies-parser.js`, `calcul-tarif.js`, `attestation-app.js`, `generateur-docx.js`).
- **`com-hebdo/*`** : découpage en 6 capacités complémentaires couvrant l'ensemble du pipeline :
  1. `com-hebdo/import-et-semaines` (`csv-parser.js`, `data-extractor.js`, `com-hebdo-app.js`)
  2. `com-hebdo/resolution-equipes` *(existant)* (`competitions.js`, `data-cleaner.js`, `visuel-renderer.js`)
  3. `com-hebdo/matchs-non-conclus` *(existant)* (`data-cleaner.js`, `data-extractor.js`, `com-hebdo-app.js`)
  4. `com-hebdo/planning-kifekoi` (`data-cleaner.js`, `kifekoi-renderer.js`)
  5. `com-hebdo/visuels-reseaux-sociaux` (`data-cleaner.js`, `visuel-renderer.js`)
  6. `com-hebdo/export-google-sheets` (`google-sheets.js`, `google-config.js`)
- **`frais-km/abandon-frais`** *(existant, enrichi)* : ajout des exigences de synchronisation inter-onglets, de dédoublonnage des tournois sur une journée, de calcul routier déterministe Haversine $\times 1,28 \times 2$ avec repli hors-ligne, des 3 tranches du barème fiscal et de la réduction d'impôt à 66 %.

### 2. Encodage des contraintes d'évolutivité dans `openspec/config.yaml`
Lors de l'étape d'application (`openspec-apply-change`), `openspec/config.yaml` sera enrichi avec :
- **`context`** :
  - Architecture SPA 100 % côté client en JavaScript Vanilla (ES Modules natifs), HTML5 déclaratif (`index.html`) et CSS natif (`css/style.css` avec variables `:root`), hébergée sur GitHub Pages.
  - Interdiction absolue de tout bundler, transpileur, framework frontend, backend ou gestionnaire de paquets (`node_modules`, `package.json`). Bibliothèques tierces chargées uniquement via CDN (`html2canvas`, Google Identity Services, `PizZip`, `Docxtemplater`, `JSZip`, `FileSaver`).
  - Rédaction intégralement en français (code, identifiants, commentaires, messages UI, commits, spécifications et artefacts OpenSpec).
  - Conventions CSV GestHand : séparateur `;`, encodage `UTF-8`, distinction `programme` vs `resultat` (`sc rec` / `fdme`).
  - Isolation modulaire : chaque outil réside dans `js/<module>/` et expose une fonction `initialiser<Module>()` appelée par `js/app.js`.
- **`rules`** :
  - `proposal` : identifier précisément les capacités impactées sous la forme `<domaine>/<capacite>` et vérifier la compatibilité sans backend.
  - `specs` : rédiger en français avec les mots-clés normatifs `SHALL`/`MUST` et `WHEN`/`THEN`, limiter chaque description d'exigence à 500 caractères maximum pour garantir la validation `--strict`.
  - `design` : privilégier la simplicité native du navigateur sans contournement artificiel dans le code applicatif.
  - `tasks` : inclure systématiquement la mise à jour de la documentation (`docs/`, `README.md`, `AGENTS.md`) et l'exécution de `make verifier` et `make openspec-verifier`.

## Risks / Trade-offs

- **[Risque] Dérive future entre les spécifications et le code lors de l'ajout de nouveaux modules (ex. `assistance`)** → L'existence de `plateforme/navigation-spa` et des règles injectées par `openspec/config.yaml` impose désormais un contrat clair dès la phase `openspec-propose`.
- **[Risque] Avertissements au mode strict (`openspec validate --strict`) sur la longueur des exigences** → Chaque exigence ajoutée est calibrée à moins de 500 caractères en déportant les cas particuliers dans des scénarios `#### Scenario:` dédiés.
