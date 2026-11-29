# Proposal

## Why

Les spécifications OpenSpec actuelles (`openspec/specs/`) ne couvrent que trois capacités ponctuelles introduites lors des dernières évolutions (`com-hebdo/resolution-equipes`, `com-hebdo/matchs-non-conclus` et `frais-km/abandon-frais`), laissant sans spécification formelle l'architecture SPA globale, l'intégralité du module `attestation` (attestations de paiement de licences) ainsi que les quatre piliers historiques du module `com-hebdo` (import CSV et gestion des semaines, planning Kifekoi et règles de table de marque/arbitrage, visuels réseaux sociaux Instagram, export Google Sheets), tandis que `openspec/config.yaml` ne définit aucun contexte ni règle projet. Compléter ce référentiel à partir du code source existant est indispensable pour garantir une base documentaire et contractuelle exhaustive permettant de piloter sereinement toutes les évolutions futures en Spec-Driven Development.

## What Changes

- **Spécification de l'architecture et de la navigation SPA (`plateforme/navigation-spa`)** :
  - Formalisation du routage côté client entre les onglets de modules (`com-hebdo`, `attestation`, `frais-km`, `assistance`), de l'en-tête identitaire multi-clubs (La Chapelaine, Portes de l'Erdre, Porterie), de l'initialisation modulaire sans état global partagé et de la préservation de l'état DOM en cours de session.
- **Spécification complète du module Attestations de paiement (`attestation/generation-attestations`)** :
  - Formalisation du parsing CSV robuste des licenciés (tolérance aux guillemets parasites, détection dynamique des colonnes avec index de repli, extraction du statut de paiement `OUI`/`NON`, assemblage de l'adresse postale complète).
  - Formalisation du calcul automatique du tarif de licence à partir de `ressources/attestation-de-paiement/tarifs.csv` selon l'année de naissance et le sexe normalisé (`H`/`F`), avec repli Senior (`<= 2005`) et BabyHand (`>= 2023`), et édition manuelle dans le tableau d'aperçu.
  - Formalisation de la génération par lot des attestations Word (`.docx`) à partir du modèle officiel du club via `PizZip` + `Docxtemplater` et de l'export en archive unique `attestations_paiement.zip`.
- **Spécification complète des capacités socles du module Com' Hebdo** :
  - `com-hebdo/import-et-semaines` : import multi-fichiers CSV/TXT GestHand, détection automatique `programme` vs `resultat` (`sc rec` / `fdme`), fusion et dédoublonnage par `code renc`, identification de notre équipe dominante par poule, sélection automatique de la semaine passée la plus proche et activation intelligente des onglets.
  - `com-hebdo/planning-kifekoi` : règles d'affectation dans les 5 sous-onglets de salles (`coutanciere`, `jahan`, `olympie`, `exterieur`, `non-defini`), scission domicile/extérieur des matchs sans date, tri chronologique, algorithme d'attribution automatique de la table de marque (match suivant ou précédent à $\le 3\text{ h}$ d'écart), formatage des arbitres désignés `(D)` et traitement des tournois de détection.
  - `com-hebdo/visuels-reseaux-sociaux` : génération des cartes Instagram **Game DAY** (`Visuel Annonce` Samedi/Dimanche regroupé par salle avec `Extérieur` en dernier) et **Les résultats** (`Visuel Résultats` avec qualification victoire/défaite/égalité, gestion des derbys et tri par catégorie d'âge), et téléchargement PNG haute définition (`scale: 2`) via `html2canvas`.
  - `com-hebdo/export-google-sheets` : authentification OAuth2 Google Identity Services, création ou vidage de la feuille hebdomadaire (`S<SS> — <J/M> & <J/M>`), écriture structurée avec bandeau de légende et mise en forme automatique par `batchUpdate` (couleurs par gymnase, bleu clair pour arbitre désigné, jaune pâle pour catégorie mineure `< U19` sur Table/Arbitrage, dimensionnement des colonnes).
- **Enrichissement de la spécification `frais-km/abandon-frais`** :
  - Précision des règles issues du code source sur le dédoublonnage des tournois sur une journée, le croisement géographique Programme/Résultats + référentiel embarqué des 66 clubs (formule routière Haversine $\times 1,28 \times 2$ avec repli hors-ligne sur La Coutancière), la synchronisation de l'import CSV depuis Com Hebdo, les trois tranches annuelles du barème fiscal et l'estimation de la réduction d'impôt de 66 %.
- **Enrichissement de la configuration `openspec/config.yaml`** :
  - Ajout du bloc `context` (stack Vanilla JS ES Modules sans bundler ni backend, langue française intégrale, conventions CSV GestHand, architecture SPA) et des `rules` par artefact (`proposal`, `specs`, `design`, `tasks`) pour guider automatiquement les prochains cycles OpenSpec.

## Capabilities

### New Capabilities
- `plateforme/navigation-spa`: architecture SPA côté client, en-tête identitaire de l'alliance, routage par onglets entre les modules et cycle de vie d'initialisation modulaire.
- `attestation/generation-attestations`: import et parsing robuste du CSV des licenciés, calcul automatique et édition des tarifs de cotisation selon `tarifs.csv`, et génération par lot d'attestations Word (`.docx`) regroupées en archive `.zip`.
- `com-hebdo/import-et-semaines`: import multi-fichiers CSV GestHand, détection automatique programme/résultat, fusion et dédoublonnage par code rencontre, et sélection automatique de la semaine et de l'onglet actif.
- `com-hebdo/planning-kifekoi`: répartition des rencontres dans les cinq onglets de salles (`Coutancière`, `Jean Jahan`, `Olympie`, `Extérieur`, `Match non défini`), affectation automatique de la table de marque (règle des 3 heures) et affichage des arbitres désignés.
- `com-hebdo/visuels-reseaux-sociaux`: génération des visuels réseaux sociaux d'annonce (`Game DAY` samedi/dimanche) et de résultats (`Les résultats` avec scores, derbys et statut victoire/défaite/égalité) et export PNG via `html2canvas`.
- `com-hebdo/export-google-sheets`: authentification OAuth2 et export formaté du planning hebdomadaire vers Google Sheets avec légende, couleurs par salle et alertes visuelles d'arbitrage désigné et de tutorat mineur (`< U19`).

### Modified Capabilities
- `frais-km/abandon-frais`: précision du croisement géographique Programme/Résultats et du calcul routier Haversine $\times 1,28 \times 2$ avec repli hors-ligne, du dédoublonnage des tournois sur une même journée, de la synchronisation d'import CSV avec Com Hebdo, des trois tranches kilométriques du barème fiscal et de l'estimation de réduction d'impôt à 66 %.

## Impact

- `openspec/specs/plateforme/navigation-spa/spec.md` (nouvelle spécification principale)
- `openspec/specs/attestation/generation-attestations/spec.md` (nouvelle spécification principale)
- `openspec/specs/com-hebdo/import-et-semaines/spec.md` (nouvelle spécification principale)
- `openspec/specs/com-hebdo/planning-kifekoi/spec.md` (nouvelle spécification principale)
- `openspec/specs/com-hebdo/visuels-reseaux-sociaux/spec.md` (nouvelle spécification principale)
- `openspec/specs/com-hebdo/export-google-sheets/spec.md` (nouvelle spécification principale)
- `openspec/specs/frais-km/abandon-frais/spec.md` (spécification principale enrichie)
- `openspec/config.yaml` (ajout du contexte architectural et des règles d'artefacts en français)
- Aucun changement fonctionnel du code applicatif (`index.html`, `js/**`, `css/**`), cette modification alignant exhaustivement le référentiel OpenSpec sur le code source en production.
