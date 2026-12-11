# Spec Delta

## ADDED Requirements

### Requirement: Choix du club bénéficiaire entre La Chapelaine Handball et Porterie Handball
Le module `Frais km` SHALL proposer un sélecteur permettant de choisir le club bénéficiaire entre `La Chapelaine Handball` (par défaut) et `Porterie Handball`, sans filtrer les matchs de l'alliance affichés dans la liste.

#### Scenario: Sélection par défaut sur La Chapelaine Handball
- **WHEN** l'utilisateur ouvre le module `Frais km`
- **THEN** `La Chapelaine Handball` est sélectionné par défaut avec La Coutancière comme adresse de départ et `P.A. Dewitte` comme contact d'envoi

#### Scenario: Basculement vers Porterie Handball
- **WHEN** l'utilisateur sélectionne `Porterie Handball` sans avoir personnalisé l'adresse de départ
- **THEN** l'adresse de départ bascule automatiquement vers `Salle Jean Jahan, 509 route de Saint-Joseph de la Porterie, 44300 Nantes`, les distances aller-retour sont recalculées et tous les collectifs restent affichés

#### Scenario: Conservation d'une adresse personnalisée lors du changement de club
- **WHEN** l'utilisateur a saisi une adresse personnalisée puis change de club bénéficiaire
- **THEN** son adresse personnalisée et ses distances calculées sont conservées sans écrasement

## MODIFIED Requirements

### Requirement: Saisie de l'adresse de départ avec La Coutancière par défaut et calcul des distances aller-retour
Le système SHALL pré-remplir l'adresse de départ avec le gymnase du club choisi (`La Coutancière` pour La Chapelaine Handball par défaut, `Salle Jean Jahan` pour Porterie Handball), calculer automatiquement les distances aller-retour vers chaque match à l'extérieur, et permettre à l'utilisateur de modifier l'adresse ou la distance d'un trajet.

#### Scenario: Adresse par défaut à La Coutancière
- **WHEN** l'utilisateur accède au formulaire des déplacements avec `La Chapelaine Handball` sélectionné sans avoir modifié l'adresse
- **THEN** le champ d'adresse de départ contient `La Coutancière, Allée des Favrières, 44240 La Chapelle-sur-Erdre` et les distances aller-retour sont calculées depuis ce point de départ

#### Scenario: Adresse par défaut à la Salle Jean Jahan pour Porterie Handball
- **WHEN** l'utilisateur sélectionne `Porterie Handball` sans avoir personnalisé l'adresse
- **THEN** le champ d'adresse de départ contient `Salle Jean Jahan, 509 route de Saint-Joseph de la Porterie, 44300 Nantes` et les distances aller-retour sont recalculées depuis ce point de départ

#### Scenario: Modification de l'adresse de départ ou d'une distance kilométrique
- **WHEN** l'utilisateur saisit sa propre adresse et lance le recalcul, ou modifie directement le nombre de kilomètres aller-retour d'un match
- **THEN** les distances aller-retour et le montant total selon le barème de l'État sont mis à jour en conséquence

### Requirement: Génération du document PDF officiel d'abandon de frais conforme à l'article 200 du CGI
Une fois le nom, le prénom, l'immatriculation, l'adresse et les matchs cochés renseignés, le système SHALL générer un document PDF (`.pdf`) sobre en tons gris adapté au club sélectionné (visuels et mentions de `La Chapelaine Handball` ou logo `assets/img/logo-porterie-handball.png` et mentions de `Porterie Handball` à Nantes), conforme à l'article 200 du CGI et au `BOI-IR-RICI-250-20`.

#### Scenario: Téléchargement du document PDF d'abandon de frais
- **WHEN** l'utilisateur a renseigné ses nom, prénom, immatriculation, adresse, conservé `La Chapelaine Handball`, sélectionné des déplacements sur une année civile (ex. `2026`, couvrant `2025/2026` et `2026/2027`) et cliqué sur le bouton de génération PDF
- **THEN** un fichier `.pdf` sobre en tons gris avec l'en-tête et le pied de page officiels de `La Chapelaine Handball` est téléchargé, contenant les saisons et l'année civile, l'identité du bénévole, le véhicule, le détail des trajets, les montants, la mention BOI-IR-RICI-250-20 (`La Chapelaine Handball`, `La Chapelle-sur-Erdre`) et les cadres de signature

#### Scenario: Téléchargement du document PDF pour Porterie Handball
- **WHEN** l'utilisateur sélectionne `Porterie Handball`, coche au moins un déplacement, complète ses informations et clique sur le bouton de génération PDF
- **THEN** un fichier `.pdf` sobre en tons gris est téléchargé avec le logo de `Porterie Handball`, la mention de l'association `Porterie Handball` dans l'attestation et le cadre club, et `Fait à Nantes`, sans l'en-tête ni le pied de page de La Chapelaine

### Requirement: Alerte d'envoi obligatoire au club et clause de non-responsabilité fiscale
Le module `Frais km` SHALL afficher un bandeau d'alerte très visible dans l'interface adapté au club choisi (contacter `P.A. Dewitte` pour La Chapelaine Handball ou `Grégoire Decamp` pour Porterie Handball, par mail ou message, avec le document signé et le scan de la carte grise) et mentionnant la non-responsabilité fiscale du club sélectionné.

#### Scenario: Affichage du bandeau d'alerte dans l'interface
- **WHEN** l'utilisateur consulte l'onglet `Frais km` avec `La Chapelaine Handball` sélectionné
- **THEN** le bandeau d'alerte bien visible indique explicitement que le document signé et le scan de la carte grise doivent être transmis à `P.A. Dewitte` (mail ou message) et que `La Chapelaine Handball` ne prend aucune responsabilité en cas de mauvais usage fiscal, sans encombrer le PDF généré

#### Scenario: Adaptation du bandeau d'alerte pour Porterie Handball
- **WHEN** l'utilisateur sélectionne `Porterie Handball` dans le module `Frais km`
- **THEN** le bandeau d'alerte se met à jour pour indiquer de transmettre le document signé et le scan de la carte grise à `Grégoire Decamp` (mail ou message) et que `Porterie Handball` ne prend aucune responsabilité en cas de mauvais usage fiscal
