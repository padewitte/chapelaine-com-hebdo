# Tasks

## 1. Configuration du contexte et des règles OpenSpec

- [x] 1.1 Mettre à jour `openspec/config.yaml` pour définir le bloc `context` (architecture SPA Vanilla JS ES Modules sans bundler ni backend, langue française intégrale, conventions CSV GestHand `;` UTF-8, découpage modulaire `js/<module>/`) et les `rules` par artefact (`proposal`, `specs`, `design`, `tasks`), puis vérifier que `openspec doctor` et `openspec validate --all` réussissent.

## 2. Synchronisation des nouvelles spécifications socles vers `openspec/specs/`

- [x] 2.1 Synchroniser les spécifications de plateforme et d'attestations (`plateforme/navigation-spa` et `attestation/generation-attestations`) vers `openspec/specs/` et vérifier leur conformité avec `openspec validate --specs --strict`.
- [x] 2.2 Synchroniser les quatre spécifications socles de Com' Hebdo (`com-hebdo/import-et-semaines`, `com-hebdo/planning-kifekoi`, `com-hebdo/visuels-reseaux-sociaux`, `com-hebdo/export-google-sheets`) ainsi que le delta d'enrichissement de `frais-km/abandon-frais` vers `openspec/specs/` et vérifier que les 9 spécifications principales passent `openspec validate --specs --strict`.

## 3. Documentation d'architecture et validation d'intégration

- [x] 3.1 Mettre à jour `docs/architecture.md` (notamment le diagramme Com' Hebdo à 5 onglets de salles incluant `Olympie` et la cartographie des spécifications OpenSpec dans `openspec/specs/`) et vérifier la cohérence documentaire.
- [x] 3.2 Exécuter `make verifier` et `make openspec-verifier` pour contrôler l'intégrité complète du projet et des spécifications OpenSpec.

## Workflow follow-up

- Archiver la modification `completer-specifications-socle` via `openspec-archive-change` une fois les tâches appliquées et vérifiées.
- Vérifier que `openspec list --specs` affiche les 9 capacités principales validées sans erreur.
