# frais-km/abandon-frais Specification

## Purpose

Cette capacité définit le module de gestion des déplacements et de génération des déclarations d'abandon de frais kilométriques des bénévoles (`#module-frais-km`), incluant le pré-chargement des exports CSV GestHand du club, la sélection multi-collectifs, le filtrage exclusif des matchs passés à l'extérieur, le calcul des distances aller-retour depuis l'adresse de départ (La Coutancière par défaut), l'application du barème kilométrique officiel de l'État par type de véhicule et la génération d'un document Word (`.docx`) officiel conforme à l'article 200 du CGI et au `BOI-IR-RICI-250-20`.

## Requirements

### Requirement: Chargement des matchs et sélection multi-collectifs dans l'onglet des déplacements
Dans l'onglet des déplacements (`#module-frais-km`), le système SHALL charger automatiquement à son initialisation les CSV GestHand configurés par défaut (tout en permettant l'import manuel de fichiers CSV supplémentaires) et proposer un sélecteur multi-collectifs ordonné des catégories les plus jeunes aux plus anciennes (`U11` à `U19`, puis `SF` et `SM`).

#### Scenario: Chargement automatique des exports du club et affichage des collectifs
- **WHEN** le module `Frais km` est initialisé
- **THEN** le système charge les fichiers `assets/csv/2026-07-01_export-0.csv`, `assets/csv/2026-07-01_export-1.csv`, `assets/csv/2026-11-23_export-0.csv`, `assets/csv/2026-11-23_export-1.csv`, `assets/csv/2026-11-23_export-2.csv`, `assets/csv/2026-11-23_export-3.csv`, `assets/csv/2026-11-23_export-4.csv` et `assets/csv/2026-11-23_export-5.csv`, puis propose les collectifs ayant des matchs sous forme de puces sélectionnables triées par catégorie d'âge croissante

#### Scenario: Sélection d'un ou plusieurs collectifs
- **WHEN** l'utilisateur clique sur un ou plusieurs collectifs (par exemple `U14M-1` et `SM-1`)
- **THEN** la liste des déplacements affichée est filtrée pour ne présenter que les matchs de ces collectifs

### Requirement: Filtrage exclusif des matchs à l'extérieur et dans le passé avec sélection des participations
Le système SHALL afficher uniquement les rencontres jouées à l'extérieur (`estDomicile === false`) et dont la date est strictement antérieure à la date du jour, et permettre à l'utilisateur de cocher les rencontres auxquelles il a participé.

#### Scenario: Exclusion des matchs à domicile et des matchs futurs
- **WHEN** les fichiers CSV contiennent des matchs à domicile, des matchs à venir et des matchs passés à l'extérieur pour le collectif sélectionné
- **THEN** seuls les matchs à l'extérieur dont la date est dans le passé sont affichés dans le tableau de sélection

#### Scenario: Sélection des déplacements effectués
- **WHEN** l'utilisateur coche ou décoche un ou plusieurs matchs passés à l'extérieur dans la liste
- **THEN** le total des kilomètres aller-retour et le montant total de l'abandon de frais sont recalculés immédiatement à partir des seuls matchs cochés

### Requirement: Saisie de l'adresse de départ avec La Coutancière par défaut et calcul des distances aller-retour
Le système SHALL proposer un champ d'adresse de départ pré-rempli par défaut avec l'adresse de La Coutancière (`La Coutancière, Allée des Favrières, 44240 La Chapelle-sur-Erdre`), calculer automatiquement la distance routière aller-retour en kilomètres vers le lieu de chaque match à l'extérieur, et permettre à l'utilisateur de modifier l'adresse ou d'ajuster manuellement la distance de chaque déplacement.

#### Scenario: Adresse par défaut à La Coutancière
- **WHEN** l'utilisateur accède au formulaire des déplacements sans avoir modifié l'adresse
- **THEN** le champ d'adresse de départ contient `La Coutancière, Allée des Favrières, 44240 La Chapelle-sur-Erdre` et les distances aller-retour sont calculées depuis ce point de départ

#### Scenario: Modification de l'adresse de départ ou d'une distance kilométrique
- **WHEN** l'utilisateur saisit sa propre adresse et lance le recalcul, ou modifie directement le nombre de kilomètres aller-retour d'un match
- **THEN** les distances aller-retour et le montant total selon le barème de l'État sont mis à jour en conséquence

### Requirement: Calcul du montant selon le type de véhicule et le barème kilométrique officiel de l'État
Le système SHALL permettre à l'utilisateur de choisir le type et la puissance fiscale de son véhicule (Voiture `3 CV et moins` à `7 CV et plus`, Moto `1-2 CV`, `3-5 CV`, `> 5 CV`, Cyclomoteur `≤ 50 cm³`, avec option véhicule 100 % électrique `+20 %`) et calculer le montant de l'abandon de frais selon le barème kilométrique officiel en vigueur de l'administration fiscale.

#### Scenario: Application du barème officiel voiture thermique et majoration électrique
- **WHEN** l'utilisateur sélectionne un total de déplacements de `200 km` avec une voiture `5 CV` thermique, puis coche l'option `Véhicule 100 % électrique (+20 %)`
- **THEN** le montant calculé passe de `127,20 €` ($200 \times 0,636\text{ €}$) à `152,64 €` ($200 \times 0,636 \times 1,20\text{ €}$)

### Requirement: Génération du document Word officiel d'abandon de frais conforme à l'article 200 du CGI
Une fois le nom, le prénom, l'immatriculation, l'adresse et les matchs cochés renseignés, le système SHALL générer et télécharger un document Word (`.docx`) doté de l'en-tête et du pied de page officiels de La Chapelaine Handball et comportant le tableau détaillé des déplacements ainsi que la déclaration expresse de renonciation au remboursement conforme à l'article 200 du CGI et au `BOI-IR-RICI-250-20`.

#### Scenario: Téléchargement du document Word d'abandon de frais
- **WHEN** l'utilisateur a renseigné ses nom, prénom, immatriculation, adresse, sélectionné au moins un match passé à l'extérieur et cliqué sur le bouton de génération Word
- **THEN** un fichier `.docx` avec l'en-tête officielle du club est téléchargé, contenant l'identité du bénévole, les caractéristiques et l'immatriculation du véhicule, le détail horodaté des trajets (date, collectif, adversaire, lieu, km A/R), le montant total évalué au barème officiel de l'État, la mention expresse d'abandon en tant que don à La Chapelaine Handball (art. 200 du CGI / `BOI-IR-RICI-250-20`) et les cadres de signature

### Requirement: Synchronisation de l'import CSV et dédoublonnage des tournois sur une même journée
Le module `Frais km` SHALL fusionner les lots CSV chargés par défaut ou importés manuellement (y compris ceux importés depuis la zone d'import de l'onglet `Com Hebdo`), dédoublonner les rencontres par `code renc`, et regrouper en un seul déplacement aller-retour toutes les rencontres d'un même tournoi de détection jouées par un même collectif à la même date et dans la même poule (`<collectif>::<date>::<num poule>`).

#### Scenario: Tournoi de détection comportant plusieurs rencontres le même jour
- **WHEN** les fichiers CSV contiennent plusieurs matchs passés à l'extérieur le même jour pour un collectif engagé dans une poule de tournoi de détection
- **THEN** un seul déplacement aller-retour est affiché dans la liste pour cette journée de tournoi avec le libellé `Tournoi (<Club recevant>)`

#### Scenario: Import de fichiers CSV depuis l'onglet Com Hebdo
- **WHEN** l'utilisateur sélectionne de nouveaux fichiers CSV via le sélecteur de fichiers de l'onglet `Com Hebdo`
- **THEN** la liste des déplacements passés à l'extérieur et les puces de collectifs de l'onglet `Frais km` sont automatiquement mises à jour avec ces fichiers

### Requirement: Résolution géographique hybride et calcul routier déterministe hors-ligne
Pour chaque déplacement à l'extérieur, le système SHALL résoudre la commune, la salle et les coordonnées GPS du club recevant en croisant les CSV Programme (`code renc` puis `Num rec`) avec le référentiel embarqué `CLUBS_GEO_PAR_NUM`, calculer la distance routière aller-retour via la distance de Haversine majorée du coefficient routier `1,28` et doublée (minimum `4 km` A/R), et assurer un repli hors-ligne sur La Coutancière si `api-adresse.data.gouv.fr` est injoignable.

#### Scenario: Enrichissement d'un match issu d'un CSV Résultats grâce au référentiel embarqué
- **WHEN** un match passé à l'extérieur provient d'un fichier CSV de résultats dépourvu de colonnes `Ville` et `nom salle`, mais dont le numéro de club recevant `Num rec` figure dans `CLUBS_GEO_PAR_NUM`
- **THEN** le système affiche la commune et la salle du référentiel au format `<Ville> (<Salle>)` et calcule automatiquement la distance aller-retour depuis les coordonnées GPS embarquées

#### Scenario: Indisponibilité réseau lors du géocodage d'une adresse personnalisée
- **WHEN** l'utilisateur clique sur `Recalculer les km` alors que l'API `api-adresse.data.gouv.fr` est hors-ligne ou renvoie une erreur
- **THEN** le système conserve un fonctionnement sans erreur en se repliant sur les coordonnées de La Coutancière

### Requirement: Application des trois tranches annuelles du barème fiscal et estimation de la réduction d'impôt de 66 %
Lors du calcul du montant total de l'abandon de frais sur la distance totale annuelle $d$ des déplacements cochés, le système SHALL sélectionner automatiquement laquelle des trois tranches réglementaires du barème fiscal s'applique selon les seuils du véhicule (`5 000 km` et `20 000 km` pour les voitures ; `3 000 km` et `6 000 km` pour les deux-roues) et afficher en temps réel la réduction d'impôt sur le revenu estimée à `66 %` du montant de l'abandon (article 200 du CGI).

#### Scenario: Affichage de la réduction d'impôt estimée à 66 %
- **WHEN** le montant total de l'abandon de frais évalué au barème officiel s'élève à `127,20 €`
- **THEN** le récapitulatif affiche un abandon de frais de `127,20 €` et une réduction d'impôt estimée (66 %) de `83,95 €`, tous deux repris dans le document Word généré
