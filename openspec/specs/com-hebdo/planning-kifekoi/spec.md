# com-hebdo/planning-kifekoi Specification

## Purpose

Cette capacité définit la génération et le rendu HTML du planning hebdomadaire des matchs (**kifekoi**) dans l'onglet `Matchs` du module Com' Hebdo, incluant la répartition par gymnase (`Coutancière`, `Jean Jahan`, `Olympie`, `Extérieur`, `Match non défini`), l'algorithme d'attribution automatique de la table de marque et l'affichage des arbitres officiellement désignés.

## Requirements

### Requirement: Répartition des rencontres dans les cinq sous-onglets de salles
Pour chaque rencontre de programme d'une semaine sélectionnée, le système SHALL déterminer son onglet d'affectation dans l'ordre suivant : `non-defini` si la date (`le`) est vide ; `exterieur` si la rencontre est à l'extérieur ; `jahan` si `nom salle` contient `JAHAN` ; `olympie` si `nom salle` contient `OLYMPIE` ; `exterieur` si `nom salle` est renseigné mais ne contient ni `COUTANCIERE`, ni `JAHAN`, ni `OLYMPIE` ; et `coutanciere` par défaut pour tout autre match à domicile.

#### Scenario: Matchs à domicile répartis entre Coutancière, Jean Jahan et Olympie
- **WHEN** trois matchs à domicile avec date fixée indiquent respectivement `SALLE DE LA COUTANCIERE`, `SALLE JEAN JAHAN` et `COMPLEXE OLYMPIE`
- **THEN** ils sont affichés respectivement dans les sous-onglets `Coutancière`, `Jean Jahan` et `Olympie`

#### Scenario: Match sans date orienté vers Match non défini
- **WHEN** une rencontre (à domicile ou à l'extérieur) possède un champ `le` vide
- **THEN** la rencontre est affectée au sous-onglet `Match non défini` sans être placée par défaut dans `Coutancière` ou `Extérieur`

#### Scenario: Entente à domicile reçue dans un gymnase hors des trois salles habituelles
- **WHEN** une rencontre d'entente classée à domicile mentionne dans `nom salle` un gymnase ne contenant ni `COUTANCIERE`, ni `JAHAN`, ni `OLYMPIE`
- **THEN** la rencontre est affectée au sous-onglet `Extérieur`

### Requirement: Scission domicile et extérieur dans l'onglet Match non défini
Dans le sous-onglet `Match non défini`, le système SHALL séparer les rencontres sans date en deux blocs distincts intitulés `Domicile — gymnase à définir` (pour les matchs à domicile) et `Extérieur — à définir` (pour les matchs à l'extérieur), chacun trié par ordre alphabétique de collectif (`poule`).

#### Scenario: Semaine comportant des matchs non définis à domicile et à l'extérieur
- **WHEN** la semaine sélectionnée contient des matchs sans date à domicile et des matchs sans date à l'extérieur
- **THEN** le sous-onglet `Match non défini` affiche d'abord le bloc `Domicile — gymnase à définir` avec les 10 colonnes domicile, puis le bloc `Extérieur — à définir` avec les 4 colonnes extérieur

### Requirement: Groupement par jour calendaire et structure des tableaux domicile et extérieur
Dans les sous-onglets `Coutancière`, `Jean Jahan`, `Olympie` et `Extérieur`, le système SHALL regrouper les rencontres par jour calendaire trié chronologiquement (samedi avant dimanche), trier les rencontres de chaque jour par horaire croissant (`HHhMM`), et afficher un tableau à 10 colonnes à domicile (incluant table, arbitrage et 5 colonnes bénévoles) ou à 4 colonnes à l'extérieur (`Horaire`, `Club hôte`, `Équipe`, `Gymnase`).

#### Scenario: Affichage chronologique d'un week-end dans un gymnase à domicile
- **WHEN** plusieurs matchs ont lieu à La Coutancière le samedi et le dimanche
- **THEN** le bloc du samedi précède celui du dimanche, le nom de la salle est affiché sous l'en-tête du jour et les matchs sont ordonnés par horaire croissant

### Requirement: Attribution automatique de la table de marque avec seuil de 3 heures
Pour chaque bloc de matchs à domicile (par salle et par jour), le système SHALL attribuer automatiquement la colonne `Table` de chaque match au collectif du match immédiatement suivant sur le même terrain si l'écart horaire est inférieur ou égal à 3 heures (`180` minutes), ou à défaut au collectif du match immédiatement précédent si l'écart horaire avec celui-ci est inférieur ou égal à 3 heures, et laisser la cellule vide (`—`) si aucun match voisin ne se trouve à moins de 3 heures.

#### Scenario: Enchaînement de matchs espacés de moins de 3 heures et dernier match du créneau
- **WHEN** trois matchs se succèdent dans la même salle à `14h00` (`U14M-1`), `16h00` (`U16M-1`) et `18h00` (`SM-1`)
- **THEN** la colonne `Table` affiche `U16M-1` pour le match de `14h00`, `SM-1` pour le match de `16h00`, et `U16M-1` (match précédent) pour le dernier match de `18h00`

#### Scenario: Match isolé séparé de plus de 3 heures des autres rencontres
- **WHEN** un match a lieu à `10h00` et le match suivant dans la même salle commence à `14h00` (écart de 4 heures, soit `240` minutes)
- **THEN** la colonne `Table` du match de `10h00` reste vide (`—`)

### Requirement: Formatage des arbitres officiels désignés et des tournois de détection
Dans les tableaux à domicile, le système SHALL afficher dans la colonne `Arbitrage` le badge officiel `D` suivi des noms issus de `arb1 designe` et `arb2 designe` séparés par ` / ` lorsqu'au moins un arbitre est désigné par la fédération (ou `—` sinon), et remplacer le nom de l'adversaire par `Tournoi Détection` lorsque le libellé de la poule contient le mot `tournoi`.

#### Scenario: Rencontre avec un ou deux arbitres désignés dans GestHand
- **WHEN** une rencontre à domicile renseigne `arb1 designe = "DUPONT JEAN"` et `arb2 designe = "MARTIN PAUL"`
- **THEN** la cellule `Arbitrage` affiche le badge `D` suivi de `DUPONT JEAN / MARTIN PAUL`

#### Scenario: Rencontre correspondant à un tournoi de détection
- **WHEN** une rencontre appartient à une poule de détection dont le libellé contient `TOURNOI`
- **THEN** la colonne `Adversaire` affiche `Tournoi Détection`
