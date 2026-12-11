# Proposition

## Pourquoi

Le module Frais km ne charge automatiquement qu'une liste explicite de six exports GestHand datés du 23 novembre 2026. Les exports `2026-07-01_export-0.csv` et `2026-07-01_export-1.csv`, pourtant présents dans `assets/csv/`, sont donc omis et leurs déplacements ne sont pas inclus.

## Modifications

- Ajouter explicitement les deux exports du 1er juillet 2026 aux CSV chargés automatiquement par le module Frais km.
- Corriger la spécification pour décrire la liste explicite des fichiers chargés par défaut, au lieu de laisser entendre que tous les fichiers présents dans `assets/csv/` sont détectés automatiquement.
- Conserver l'import manuel de CSV supplémentaires et les filtres métier existants.

## Capacités

### Nouvelles capacités

Aucune.

### Capacités modifiées

- `frais-km/abandon-frais` : préciser les huit exports GestHand chargés par défaut et maintenir l'import manuel de fichiers supplémentaires.

## Impact

- `js/frais-km/frais-km-app.js` : ajouter les deux chemins à la liste de chargement automatique.
- Spécification OpenSpec `frais-km/abandon-frais` : préciser que le chargement automatique porte sur les chemins explicitement configurés, et nommer les huit exports actuels.
- Aucun changement d'API, de dépendance ou d'architecture ; le traitement reste côté navigateur.
