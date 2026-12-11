# Tâches

## 1. Chargement des exports par défaut

- [x] 1.1 Ajouter les deux chemins `2026-07-01_export-0.csv` et `2026-07-01_export-1.csv` à la liste de chargement automatique de `js/frais-km/frais-km-app.js` et vérifier que les huit chemins configurés correspondent à des fichiers présents dans `assets/csv/`.
- [x] 1.2 Lancer l'application localement et vérifier dans le navigateur que les huit CSV sont demandés avec succès, que les collectifs/matchs sont disponibles et que l'import manuel de CSV reste fonctionnel.

## 2. Validation

- [x] 2.1 Vérifier que le delta `frais-km/abandon-frais` énumère les huit fichiers chargés par défaut, puis exécuter `make verifier` et `make openspec-verifier` sans erreur.

## Workflow follow-up

- Archiver le changement après revue et validation afin de synchroniser le delta dans `openspec/specs/`.
