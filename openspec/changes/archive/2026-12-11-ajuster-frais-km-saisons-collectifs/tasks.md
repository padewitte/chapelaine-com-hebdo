# Tâches

## 1. Interface HTML et styles de la sélection multi-saisons et des collectifs détaillés

- [x] 1.1 Ajouter dans `index.html` (`#module-frais-km`) la carte de sélection multi-saisons (`#fkm-saisons-pills`, boutons `#fkm-btn-toutes-saisons` et `#fkm-btn-aucune-saison`) avant la sélection des collectifs, et renuméroter les étapes affichées (`2.` Saisons, `3.` Collectifs, `4.` Déplacements) ; vérifier que tous les identifiants DOM sont présents et uniques.
- [x] 1.2 Ajouter dans `css/style.css` les styles nécessaires aux puces de saisons (réutilisation/extension de `.fkm-collectifs-pills` / `.fkm-pill`) et à l'affichage détaillé du collectif dans le tableau (`.fkm-collectif-detail` ou équivalent) ; vérifier avec `biome lint css/` qu'aucune anomalie CSS n'est signalée.

## 2. Logique métier dans le module Frais km

- [x] 2.1 Implémenter `estTournoiOuTriangulaireExclu(poule, competition)` dans `js/frais-km/frais-km-app.js` en remplaçant l'ancien dédoublonnage de tournois ; vérifier sur les 8 CSV par défaut que les tournois École de hand, tournois de détection et triangulaires sont exclus tandis que `COUPE PDLL FEM REGION ; 1/4 FINALE TOURNOI 1` reste présent et que `Com Hebdo` est inchangé.
- [x] 2.2 Implémenter `determinerSaison(dateObj)` (septembre à juin, juillet/août ignorés), le stockage des saisons dans `etat` (saison la plus récente active par défaut), `afficherPucesSaisons()` et les boutons rapides associés ; vérifier que le clic sur les puces de saisons met à jour les puces de collectifs, leurs compteurs, le tableau et le récapitulatif.
- [x] 2.3 Implémenter `determinerCategorieFiltre(collectif, poule, competition)` pour regrouper les catégories jeunes (`U11F`…`U19M`) tout en conservant les collectifs Séniors séparés (`SF-1`, `SF-2`, `SM-1`…`SM-4`) avec repli sur les compétitions des saisons antérieures ; vérifier qu'une seule puce `U15F` regroupe `U15F D1`, `U15F D6`, `U15F-1`, `U15F-2`, et que `SF-1`…`SM-4` restent distincts.
- [x] 2.4 Implémenter `formaterNomNotreEquipe(nom, numClub)` et l'enrichissement de chaque déplacement (`collectif`, `notreEquipe`, `detailCollectif`) puis mettre à jour `afficherTableauDeplacements()` pour afficher clairement le collectif/poule, notre équipe et la coupe dans la colonne « Collectif » ; vérifier que chaque ligne U15F ou Sénior permet d'identifier sans ambiguïté l'équipe engagée.
- [x] 2.5 Gérer une sélection de collectifs indépendante par saison active (`collectifsSelectionnesParSaison` et groupes `.fkm-saison-group` dans `#fkm-collectifs-pills`) ; vérifier qu'en activant `2025/2026` (`U12M`) et `2026/2027` (`U14M`), seuls les matchs `(2025/2026, U12M)` et `(2026/2027, U14M)` sont affichés sans croisement.
- [x] 2.6 Filtrer les rencontres à partir de l'année civile `2026` (`ANNEE_CIVILE_MIN = 2026`) et afficher un sélecteur d'année civile obligatoire (`#fkm-annee-card`) dès que plusieurs années (`>= 2026`) sont disponibles ; vérifier que 0 match de 2025 n'est retenu par défaut et que le choix devient obligatoire en présence de plusieurs années civiles.
- [x] 2.7 Afficher pour les matchs Séniors l'intitulé de poule (ou le tour de coupe) plutôt que la désignation courte (`SF-1`…`SM-4`) dans le tableau et le `.docx` ; vérifier que `HONFPL; POULE B`, `1DTM - POULE BASSE B`, etc. apparaissent bien dans la colonne « Collectif ».

## 3. Génération du document PDF (.pdf) et bandeau d'alerte

- [x] 3.1 Mettre à jour `js/frais-km/generateur-abandon-docx.js` et l'appel depuis `js/frais-km/frais-km-app.js` pour calculer dynamiquement `[SAISON]` à partir des déplacements cochés (tri chronologique, séparateur ` & `) et inclure le collectif/poule ainsi que notre équipe dans `DEPLACEMENTS[].COLLECTIF` ; vérifier via une génération de test que le `.docx` produit contient la bonne saison et des lignes lisibles.
- [x] 3.2 Remplacer la génération Word (`.docx`) par la génération PDF (`.pdf`) sobre en tons gris via `jsPDF` et `jsPDF-AutoTable` (CDN) dans `js/frais-km/generateur-abandon-pdf.js`, extraire `entete-chapelaine.jpg` et `pied-de-page-chapelaine.jpg` dans `ressources/frais-km/`, supprimer `generateur-abandon-docx.js` et `modele-abandon-frais-chapelaine.docx`, et mettre à jour le bouton `#fkm-btn-generer-pdf` ; vérifier le rendu et la normalisation WinAnsi du PDF généré.
- [x] 3.3 Ajouter un bandeau d'alerte bien visible (`.fkm-alert-envoi`) dans `index.html` / `css/style.css` rappelant l'envoi signé à P.A. Dewitte (mail ou message) avec scan de carte grise et l'absence de responsabilité du club en cas de mauvais usage fiscal (sans encombrer le PDF) ; vérifier la présence dans l'interface.

## 4. Documentation, vérification visuelle et validation

- [x] 4.1 Mettre à jour `docs/architecture.md` pour refléter l'exclusion des tournois/triangulaires, le filtrage multi-saisons (septembre à juin) et le regroupement des catégories jeunes dans `Frais km` ; vérifier la cohérence avec les fichiers modifiés.
- [x] 4.2 Créer ou mettre à jour le fichier de session IA dans `.sessions/` via `make session` (ou format conforme à `AGENTS.md`).
- [x] 4.3 Démarrer le serveur local (`make servir`) et effectuer une vérification visuelle dans le navigateur sur l'onglet `Frais km` (puces de saisons `2026/2027` et `2025/2026`, puces regroupées, tableau sans tournois/triangulaires, téléchargement `.docx`), puis vérifier que l'onglet `Com Hebdo` reste intact.
- [x] 4.4 Exécuter `make verifier` et `make openspec-verifier` et confirmer 0 erreur sur le lint Biome, la structure et la validation OpenSpec.

## Workflow follow-up

- Archiver le changement via `openspec-archive-change` après revue, vérification visuelle et fusion sur `main` afin de synchroniser le delta dans `openspec/specs/frais-km/abandon-frais/spec.md`.
