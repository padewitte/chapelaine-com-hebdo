# Tasks

## 1. Préparation automatique de l'environnement (`make prepare`)

- [x] 1.1 Ajouter la cible `prepare` (et l'alias `preparer`) dans le `Makefile` pour vérifier `brew` et installer automatiquement via `brew install` tout outil manquant parmi `git`, `python3`, `openspec`, `biome` et `gh`, puis exécuter `make prepare` pour vérifier que tous les binaires (notamment `biome`) sont installés et opérationnels.

## 2. Configuration de Biome et cibles de lint / formatage

- [x] 2.1 Créer `biome.json` à la racine avec les règles du projet (indentation 2 espaces, guillemets simples JS, points-virgules obligatoires, variables globales CDN `html2canvas`, `google`, `PizZip`, `docxtemplater`, `JSZip`, `saveAs`) et ajouter les cibles `make lint`, `make formater` ainsi que l'appel à Biome dans `make verifier`, puis vérifier que `make lint` s'exécute sans erreur.
- [x] 2.2 Mettre à jour la documentation (`AGENTS.md`, `README.md`, `docs/developpement.md`) pour référencer `make prepare`, `make lint` et `make formater`, et vérifier la cohérence documentaire avec `make help`.

## 3. Vérification globale d'intégration

- [x] 3.1 Exécuter `make verifier` et `make openspec-verifier` pour confirmer que le contrôle structurel, le linter Biome et la validation OpenSpec passent avec succès.

## Workflow follow-up

- Synchroniser la spécification `plateforme/qualite-et-outillage` vers `openspec/specs/` et archiver la modification via `openspec-archive-change`.
- Vérifier que `openspec validate --all --strict` réussit après archivage.
