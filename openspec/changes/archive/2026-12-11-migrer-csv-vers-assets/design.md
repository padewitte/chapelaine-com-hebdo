# Design

## Context

L'application charge les exports depuis `assets/csv/`, tandis que `matchs/` conserve des exports historiques non utilisés par les chemins applicatifs. Les deux répertoires contiennent à ce jour cinq exports historiques dont un est strictement identique à un fichier de `assets/csv/`, après comparaison octet par octet.

## Goals / Non-Goals

**Goals:**
- Faire de `assets/csv/` la seule arborescence de fichiers CSV GestHand du dépôt.
- Conserver chaque export ayant un contenu distinct avec un nom lisible.
- Retirer uniquement les doublons strictement identiques.
- Mettre la documentation à jour sans modifier le comportement du site.

**Non-Goals:**
- Modifier le contenu des exports migrés.
- Modifier les méthodes de chargement ou de parsing des fichiers CSV.
- Fusionner automatiquement des exports couvrant des périodes similaires.
- Créer une compatibilité rétroactive pour l'ancien chemin `matchs/`.

## Decisions

- Conserver les exports comme fichiers bruts UTF-8 sans normalisation de contenu.
- Migrer les quatre exports distincts avec des noms décrivant leur période ou leur rôle :
  - `2026-09-18_Export_GH-competition.csv` vers `resultats_06-09_au-12-09.csv`
  - `2026-09-18_Export_GH-competition (1).csv` vers `programme_18-09_semaine-36.csv`
  - `2026-09-18_Export_GH-competition (3).csv` vers `programme_18-09_semaine-38.csv`
  - `2026-10-15_Export_GH-competition.csv` vers `programme_15-10_semaine-47.csv`
- Supprimer `2026-09-18_Export_GH-competition (2).csv`, strictement identique à `assets/csv/resultats_12-09.csv`.
- Supprimer le répertoire `matchs/` après vérification qu'il ne contient plus aucun fichier.
- Mettre à jour les descriptions d'arborescence de `AGENTS.md` et `docs/architecture.md`.
- Utiliser les artefacts OpenSpec uniquement pour cette migration ; aucune spécification fonctionnelle n'est modifiée.

## Risks / Trade-offs

- [La fusion ou suppression d'un export pourrait perdre une variante utile] → Comparaison strictement définie : seuls les fichiers octet pour octet identiques sont supprimés ; les autres sont conservés.
- [Un ancien chemin documentaire pourrait rester référencé] → Recherche ciblée sur `matchs/` et `matchs` après migration, avec mise à jour des seules références historiques utiles.
- [Un renommage pourrait rendre difficiles les provenances historiques] → Conserver la date d'export dans les nouveaux noms, complétée par le type programme/résultat.

## Migration Plan

1. Migrer les fichiers distincts vers `assets/csv/` avec les noms décidés ci-dessus.
2. Supprimer le seul doublon strict.
3. Supprimer `matchs/` vide.
4. Corriger `AGENTS.md` et `docs/architecture.md`.
5. Vérifier l'absence de références actives à `matchs/`, la structure du projet et les validations OpenSpec.
6. Rétablir un état précédent uniquement via le commit ou diff Git si une régression est détectée.
