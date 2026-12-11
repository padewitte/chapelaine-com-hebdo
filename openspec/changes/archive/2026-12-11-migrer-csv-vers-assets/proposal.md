# Proposal

## Why

Les exports CSV GestHand sont répartis entre `matchs/` et `assets/csv/`, alors que l'application charge uniquement les données depuis `assets/csv/`. Cette duplication crée deux sources historiques difficiles à distinguer, augmente le risque de divergence et entre en contradiction avec la documentation du dépôt.

## What Changes

- Centraliser les jeux d'essai CSV GestHand encore utiles dans `assets/csv/`.
- Déplacer les quatre fichiers dont le contenu n'est pas strictement déjà présent dans `assets/csv/` vers ce répertoire avec des noms explicites.
- Supprimer de `matchs/` l'unique fichier strictement dupliqué dans `assets/csv/`.
- Retirer l'ancien répertoire `matchs/` une fois tous ses contenus migrés.
- Mettre à jour `AGENTS.md` et `docs/architecture.md` pour documenter `assets/csv/` comme emplacement unique des CSV.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

Aucune : la migration conserve les formats CSV, le chargement applicatif et les comportements existants.

## Impact

- Répertoire `assets/csv/` : devient l'emplacement unique des exports GestHand.
- Répertoire `matchs/` : supprimé après migration.
- Documentation : `AGENTS.md` et `docs/architecture.md`.
- Références aux anciens chemins : mises à jour dans les artefacts nouveaux ou actifs lorsque nécessaire.
