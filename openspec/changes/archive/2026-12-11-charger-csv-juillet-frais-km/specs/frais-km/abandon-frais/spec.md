# Spec Delta

## MODIFIED Requirements

### Requirement: Chargement des matchs et sélection multi-collectifs dans l'onglet des déplacements
Dans l'onglet des déplacements (`#module-frais-km`), le système SHALL charger automatiquement à son initialisation les CSV GestHand configurés par défaut (tout en permettant l'import manuel de fichiers CSV supplémentaires) et proposer un sélecteur multi-collectifs ordonné des catégories les plus jeunes aux plus anciennes (`U11` à `U19`, puis `SF` et `SM`).

#### Scenario: Chargement automatique des exports du club et affichage des collectifs
- **WHEN** le module `Frais km` est initialisé
- **THEN** le système charge les fichiers `assets/csv/2026-07-01_export-0.csv`, `assets/csv/2026-07-01_export-1.csv`, `assets/csv/2026-11-23_export-0.csv`, `assets/csv/2026-11-23_export-1.csv`, `assets/csv/2026-11-23_export-2.csv`, `assets/csv/2026-11-23_export-3.csv`, `assets/csv/2026-11-23_export-4.csv` et `assets/csv/2026-11-23_export-5.csv`, puis propose les collectifs ayant des matchs sous forme de puces sélectionnables triées par catégorie d'âge croissante

#### Scenario: Sélection d'un ou plusieurs collectifs
- **WHEN** l'utilisateur clique sur un ou plusieurs collectifs (par exemple `U14M-1` et `SM-1`)
- **THEN** la liste des déplacements affichée est filtrée pour ne présenter que les matchs de ces collectifs
