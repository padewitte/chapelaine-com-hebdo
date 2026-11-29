# Spec Delta

## ADDED Requirements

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
