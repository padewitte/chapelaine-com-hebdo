# Tasks

## 1. Migration des fichiers

- [x] 1.1 Déplacer `matchs/2026-09-18_Export_GH-competition.csv` vers `assets/csv/resultats_06-09_au-12-09.csv` en conservant exactement le contenu, puis vérifier que le fichier existe à destination et est absent de `matchs/`.
- [x] 1.2 Déplacer `matchs/2026-09-18_Export_GH-competition (1).csv` vers `assets/csv/programme_18-09_semaine-36.csv` en conservant exactement le contenu, puis vérifier les deux chemins.
- [x] 1.3 Déplacer `matchs/2026-09-18_Export_GH-competition (3).csv` vers `assets/csv/programme_18-09_semaine-38.csv` en conservant exactement le contenu, puis vérifier les deux chemins.
- [x] 1.4 Déplacer `matchs/2026-10-15_Export_GH-competition.csv` vers `assets/csv/programme_15-10_semaine-47.csv` en conservant exactement le contenu, puis vérifier les deux chemins.
- [x] 1.5 Supprimer `matchs/2026-09-18_Export_GH-competition (2).csv` après confirmation de son identité octet pour octet avec `assets/csv/resultats_12-09.csv`, puis vérifier que seul ce doublon a été supprimé.
- [x] 1.6 Supprimer le répertoire `matchs/` vide et vérifier qu'aucune référence active à ce répertoire ne subsiste hors des historiques de session.

## 2. Documentation

- [x] 2.1 Mettre à jour `AGENTS.md` pour décrire `assets/csv/` comme emplacement unique des exports GestHand et vérifier qu'il ne cite plus `matchs/` comme arborescence active.
- [x] 2.2 Mettre à jour `docs/architecture.md` pour remplacer les références à `matchs/` par `assets/csv/` et vérifier les diagrammes et l'arborescence.

## 3. Intégration et validation

- [x] 3.1 Vérifier que tous les CSV de `assets/csv/` restent séparés par `;`, encodés en UTF-8 et distincts comme fichiers du programme ou des résultats.
- [x] 3.2 Vérifier qu'aucun chemin `matchs/` n'est utilisé par le code, les exports chargés ou la documentation active.
- [x] 3.3 Exécuter `make verifier` et confirmer l'absence d'erreurs.
- [x] 3.4 Exécuter `make openspec-verifier` et confirmer que toutes les spécifications et propositions sont valides.
