# Conception

## Contexte

Voir `proposal.md`. Le module utilise déjà une liste explicite de chemins CSV et `fetch` pour charger les exports depuis l'hébergement statique.

## Objectifs / Hors périmètre

**Objectifs :**
- Inclure les deux exports du 1er juillet dans la liste existante sans modifier le traitement des CSV.
- Faire correspondre la spécification à cette liste explicite.

**Hors périmètre :**
- Découvrir automatiquement tous les fichiers du répertoire `assets/csv/`.
- Modifier l'import manuel ou les filtres de matchs.

## Décisions

- Étendre la liste de chemins par défaut avec `2026-07-01_export-0.csv` et `2026-07-01_export-1.csv`. Une liste explicite s'intègre au chargement statique existant et évite de dépendre d'une API de listing de répertoire.
- Décrire dans le delta de spécification les huit chemins chargés à l'initialisation, pour que la promesse soit vérifiable et ne suggère pas un balayage dynamique du répertoire.

## Risques / compromis

- [Un export référencé peut être absent du déploiement] → Vérifier la présence des deux fichiers dans `assets/csv/` et valider les changements avec les contrôles du projet.
