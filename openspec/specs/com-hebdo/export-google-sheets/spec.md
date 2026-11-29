# com-hebdo/export-google-sheets Specification

## Purpose

Cette capacité définit l'export du planning hebdomadaire des matchs (**kifekoi**) vers un classeur Google Sheets partagé via l'API Google Sheets v4 et Google Identity Services, incluant le nommage automatique de l'onglet, la structuration par salle et par jour, le bandeau de légende et la mise en forme conditionnelle (couleurs par gymnase, arbitres désignés et catégories mineures `< U19`).

## Requirements

### Requirement: Authentification OAuth2 et création ou réinitialisation de la feuille hebdomadaire
Lorsque l'utilisateur clique sur `Exporter vers Google Sheets`, le système SHALL obtenir un jeton d'accès OAuth2 sur le périmètre `https://www.googleapis.com/auth/spreadsheets`, déterminer le titre de la feuille hebdomadaire au format `S<SS> — <J1/M1> & <J2/M2>` (ou `S<SS> — <J1/M1>` si une seule date est présente, ou `S<SS>` sans date), et créer l'onglet s'il n'existe pas ou vider la plage `A1:Z1000` s'il existe déjà.

#### Scenario: Création ou mise à jour de la feuille d'un week-end de deux jours
- **WHEN** l'utilisateur exporte la semaine `2026-48` contenant des matchs le `2026-11-28` et le `2026-11-29`
- **THEN** le système cible la feuille nommée `S48 — 28/11 & 29/11` dans le classeur configuré, la crée ou la nettoie, puis y écrit le planning

### Requirement: Structuration des lignes exportées avec légende et sections par salle
Le système SHALL écrire en première ligne de la feuille le bandeau de légende `LÉGENDE | Arbitre désigné (D) | Suivi requis (< U19)`, suivi des sections non vides dans l'ordre `COUTANCIÈRE`, `JEAN JAHAN`, `OLYMPIE`, `EXTÉRIEUR` puis `MATCH NON DÉFINI` (scindé en `Domicile — gymnase à définir` et `Extérieur — à définir`), chaque section regroupant les rencontres par jour avec la ligne d'en-tête à 10 colonnes à domicile ou à 4 colonnes à l'extérieur.

#### Scenario: Écriture d'un match à domicile avec table de marque et arbitre désigné
- **WHEN** un match à domicile dispose d'une attribution `_table` et d'un arbitre officiel désigné
- **THEN** la ligne exportée contient l'horaire, l'équipe, l'adversaire, le collectif affecté à la table de marque, la mention `(D) <Nom arbitre>` dans la colonne `Arbitrage`, et cinq cellules vides prêtes à être remplies pour `Arb. backup`, `Suivi`, `Resp. Salle`, `Animation` et `Anim Indispo`

### Requirement: Mise en forme automatique des couleurs et des colonnes dans Google Sheets
Après l'écriture des valeurs, le système SHALL appliquer via `batchUpdate` la couleur identitaire de chaque salle sur son bandeau de titre, un fond bleu clair sur la cellule `Arbitrage` en présence d'un arbitre officiel désigné, un fond jaune pâle sur `Table` (et sur `Arbitrage` sans désignation officielle) pour toute catégorie mineure (`< U19`), l'ajustement automatique des colonnes `A` à `D` et une largeur fixe de `150` pixels sur les colonnes `E` à `J`.

#### Scenario: Colorisation d'un match de catégorie mineure sans arbitre désigné
- **WHEN** une ligne de match à domicile concerne le collectif `U15F-1` (`< U19`) et n'a pas d'arbitre officiel désigné
- **THEN** les cellules `Table` (colonne `D`) et `Arbitrage` (colonne `E`) reçoivent toutes deux un fond jaune pâle indiquant qu'un suivi de tuteur est requis

#### Scenario: Colorisation d'un match de catégorie mineure avec arbitre officiel désigné
- **WHEN** une ligne de match à domicile concerne le collectif `U17F-1` (`< U19`) et possède un arbitre officiel désigné
- **THEN** la cellule `Table` (colonne `D`) reçoit un fond jaune pâle tandis que la cellule `Arbitrage` (colonne `E`) reçoit un fond bleu clair prioritaire
