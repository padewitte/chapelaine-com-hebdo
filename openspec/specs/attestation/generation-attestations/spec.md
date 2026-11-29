# attestation/generation-attestations Specification

## Purpose

Cette capacité définit le module de génération d'attestations de paiement de licences (`#module-attestation`), couvrant l'import et le parsing robuste du fichier CSV de licenciés, le calcul automatique et l'édition des cotisations à partir de `tarifs.csv`, ainsi que la génération par lot de documents Word (`.docx`) regroupés dans une archive `.zip`.

## Requirements

### Requirement: Import et analyse robuste du fichier CSV des licenciés
Dans le module `Attestations`, le système SHALL permettre l'import d'un fichier CSV de licenciés (par glisser-déposer ou sélection de fichier, encodé en UTF-8 avec séparateur `;`), identifier dynamiquement les colonnes par leur en-tête (avec index de position en repli) et découper les lignes en tolérant les guillemets parasites non appariés à l'intérieur d'une valeur.

#### Scenario: Ligne CSV comportant un guillemet parasite au milieu ou en fin de nom
- **WHEN** une ligne du CSV contient une valeur telle que `DUBOIS";Jean;M;...` où un guillemet n'ouvre pas le champ en première position
- **THEN** le parseur ne fusionne pas les colonnes suivantes, conserve le découpage sur le point-virgule `;` et nettoie les guillemets superflus aux extrémités

#### Scenario: Fichier CSV vide ou sans lignes de données
- **WHEN** l'utilisateur importe un fichier CSV ne comportant qu'une ligne d'en-tête ou aucune ligne valide
- **THEN** l'aperçu affiche l'état vide `Aucun licencié trouvé dans le fichier.` et le bouton `Générer les attestations` demeure désactivé

### Requirement: Reconstruction de l'adresse postale et détection du statut de paiement
Pour chaque licencié importé, le système SHALL construire une adresse postale complète en assemblant dans l'ordre les champs non vides (`rue`, `Appt <num_appt>`, `residence`, `lieu_dit`, puis `<cp> <ville>`) et déterminer le statut de paiement (`OUI` ou `NON`) à partir de la colonne `paiement_effectue` ou, à défaut, de la première cellule de la ligne contenant exactement `OUI` ou `NON`.

#### Scenario: Licencié avec numéro d'appartement, résidence et code postal
- **WHEN** une ligne CSV renseigne `rue = "12 rue des Sports"`, `num_appt = "4B"`, `residence = "Les Érables"`, `cp = "44240"` et `ville = "La Chapelle-sur-Erdre"`
- **THEN** l'adresse complète générée est `12 rue des Sports, Appt 4B, Les Érables, 44240 La Chapelle-sur-Erdre`

#### Scenario: Détection du paiement effectué par colonne dédiée ou par repli
- **WHEN** la colonne `paiement_effectue` contient `oui` (ou qu'en l'absence de cette colonne une cellule de la ligne vaut `OUI`)
- **THEN** le statut de paiement du licencié est normalisé à `OUI`

### Requirement: Calcul automatique du tarif de cotisation selon l'année de naissance et le sexe
Le système SHALL charger le barème `ressources/attestation-de-paiement/tarifs.csv`, extraire l'année de naissance à 4 chiffres (`19xx` ou `20xx`) et normaliser le sexe en `H` ou `F` afin d'associer automatiquement le tarif de licence correspondant, avec un repli sur le tarif Senior (`2005`) pour les licenciés nés avant 2005 et sur le tarif Baby (`2023`) pour ceux nés après 2023.

#### Scenario: Correspondance exacte d'année de naissance et de sexe
- **WHEN** un licencié masculin (`Masculin`, `M` ou `H`) est né le `14/05/2013`
- **THEN** l'année `2013` et le sexe `H` sont extraits et le tarif calculé à partir de `tarifs.csv` est de `220` € (`U14G`)

#### Scenario: Repli Senior pour un licencié adulte né avant 2005
- **WHEN** une licenciée féminine (`Féminin` ou `F`) est née en `1992`
- **THEN** le système applique le tarif Senior `SF` de référence (`2005`, `F`), soit `255` €

#### Scenario: Repli Baby pour un enfant né après 2023
- **WHEN** un licencié est né en `2024`
- **THEN** le système applique le tarif `BABY` de référence (`2023`), soit `145` €

### Requirement: Aperçu interactif des licenciés et modification manuelle du tarif
Après l'import du CSV, le système SHALL afficher un compteur récapitulatif (nombre de licenciés chargés et nombre de tarifs calculés), activer le sélecteur de modèle Word officiel et présenter un tableau permettant à l'utilisateur de modifier manuellement le montant en euros de n'importe quel licencié avant la génération.

#### Scenario: Modification manuelle du tarif d'un licencié dans l'aperçu
- **WHEN** l'utilisateur remplace dans le tableau d'aperçu le tarif calculé d'un licencié par `180`
- **THEN** le montant retenu pour ce licencié lors de la génération de son attestation Word est mis à jour à `180` €

### Requirement: Génération par lot des attestations Word et téléchargement en archive ZIP
Lorsque l'utilisateur clique sur `Générer les attestations`, le système SHALL injecter les données de chaque licencié (`[PRENOM]`, `[NOM]`, `[DATE DE NAISSANCE]`, `[ADRESSE COMPLETE]`, `[MONTANT LICENCE]`, `[DATE DU JOUR]` au format `JJ/MM/AAAA`) dans le modèle Word sélectionné, empaqueter chaque document sous le nom `attestation_<NOM>_<PRENOM>.docx` (normalisé sans accents ni caractères spéciaux) et déclencher le téléchargement de l'archive `attestations_paiement.zip`.

#### Scenario: Génération d'une archive ZIP pour une liste de licenciés
- **WHEN** trois licenciés sont chargés dans l'aperçu et que l'utilisateur clique sur `Générer les attestations`
- **THEN** une archive `attestations_paiement.zip` contenant trois fichiers `.docx` individuels remplis avec le modèle officiel de La Chapelaine Handball est téléchargée par le navigateur
