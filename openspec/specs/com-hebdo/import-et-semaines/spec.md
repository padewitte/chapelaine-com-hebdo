# com-hebdo/import-et-semaines Specification

## Purpose

Cette capacité définit le pipeline d'import multi-fichiers des exports CSV GestHand dans le module Com' Hebdo (`#module-com-hebdo`), la détection automatique entre fichiers de programmes et de résultats, la fusion dédoublonnée des rencontres par semaine ainsi que la sélection automatique de la semaine et des onglets de visualisation.

## Requirements

### Requirement: Import multi-fichiers CSV GestHand et détection automatique du type
Le système SHALL permettre d'importer simultanément un ou plusieurs fichiers `.csv` ou `.txt` GestHand (encodés en UTF-8 avec séparateur `;`) par glisser-déposer ou sélection de fichiers, et déterminer automatiquement le type de chaque fichier en classant comme `resultat` tout fichier dont l'en-tête comporte une colonne contenant `sc rec` ou `fdme`, et comme `programme` tout autre fichier.

#### Scenario: Import simultané de fichiers de programmes et de résultats
- **WHEN** l'utilisateur dépose en une seule opération des exports CSV dépourvus de colonne `sc rec` et des exports CSV comportant les colonnes `sc rec` et `sc vis`
- **THEN** le système réinitialise le magasin de données de la session, classe les premiers dans les rencontres de programme et les seconds dans les résultats, et agrège l'ensemble des semaines présentes

### Requirement: Fusion multi-exports, dédoublonnage par code rencontre et identification de notre équipe
Lors de l'ajout de fichiers CSV, le système SHALL dédoublonner les rencontres partageant un même identifiant `code renc` (notamment lors d'un derby exporté par deux clubs de l'alliance) et identifier pour chaque ligne l'équipe du club concernée (`_nous` et `_numNous`), avec repli sur l'équipe du club la plus fréquente dans la poule.

#### Scenario: Derby présent dans les exports de deux clubs de l'alliance
- **WHEN** deux fichiers CSV importés contiennent la même rencontre identifiée par le même `code renc`
- **THEN** la rencontre n'est enregistrée qu'une seule fois pour la semaine correspondante

#### Scenario: Identification de notre équipe dans une poule
- **WHEN** une rencontre oppose l'une de nos équipes à un club extérieur (ou deux clubs tiers lors d'une triangulaire hébergée dans notre poule)
- **THEN** le système associe à la rencontre le nom et le numéro de club de notre équipe engagée dans cette poule

### Requirement: Peuplement du sélecteur de semaine et activation automatique des onglets
À l'issue de l'import CSV, le système SHALL peupler le sélecteur `#semaine-select` avec les semaines ISO (`YYYY-SS`) triées chronologiquement au format `Semaine <SS> — <JJ/MM>` (date du samedi de la semaine), sélectionner par défaut la semaine passée la plus proche de la date du jour (ou à défaut la première semaine disponible), et activer automatiquement l'onglet principal et le premier sous-onglet de salle disposant de données.

#### Scenario: Sélection par défaut de la semaine passée la plus proche
- **WHEN** les fichiers importés couvrent des semaines antérieures et postérieures à la date du jour
- **THEN** le sélecteur `#semaine-select` sélectionne automatiquement la semaine dont le samedi est immédiatement antérieur à la date du jour et déclenche le rendu de cette semaine

#### Scenario: Bascule automatique sur l'onglet Résultats en l'absence de programme
- **WHEN** la semaine sélectionnée ne contient aucun match de programme mais comporte des résultats joués
- **THEN** l'application active automatiquement l'onglet principal `Visuel Résultats` et désactive le bouton `Exporter vers Google Sheets`

#### Scenario: Activation automatique du premier sous-onglet de salle non vide
- **WHEN** la semaine sélectionnée contient des matchs de programme uniquement à `Jean Jahan` et à l'`Extérieur` (aucun à `Coutancière`)
- **THEN** l'application active l'onglet principal `Matchs`, active le bouton `Exporter vers Google Sheets` et sélectionne automatiquement le sous-onglet `Jean Jahan`
