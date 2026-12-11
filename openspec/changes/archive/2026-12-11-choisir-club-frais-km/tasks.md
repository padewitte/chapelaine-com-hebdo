# Tâches

## 1. Interface HTML et constantes géographiques des clubs

- [x] 1.1 Ajouter dans `js/frais-km/distances-clubs.js` les constantes `ADRESSE_JEAN_JAHAN_DEFAUT` et `COORD_JEAN_JAHAN` pour `Porterie Handball` ; vérifier via `biome lint js/frais-km/` l'absence d'anomalie.
- [x] 1.2 Ajouter dans `index.html` (`#module-frais-km`) le sélecteur `#fkm-club-select` (`La Chapelaine Handball` par défaut et `Porterie Handball`), un identifiant sur le label d'adresse (`#fkm-adresse-label`) ainsi que les spans dynamiques `#fkm-alerte-contact` et `#fkm-alerte-club` dans `.fkm-alert-envoi` ; vérifier l'unicité de tous les identifiants DOM.

## 2. Logique applicative du choix de club

- [x] 2.1 Définir la table `CLUBS_FRAIS_KM` et le suivi `adressePersonnalisee` dans `js/frais-km/frais-km-app.js` et brancher le changement de club (`#fkm-club-select`) pour mettre à jour l'adresse par défaut, le bouton `#fkm-btn-reset-adresse`, le recalcul des distances A/R (si adresse non personnalisée), le bandeau d'alerte (`P.A. Dewitte` vs `Grégoire Decamp`) et conserver tous les matchs accessibles ; vérifier en test Node que l'adresse bascule sur Jean Jahan ou reste préservée si personnalisée.

## 3. Génération du PDF adaptée au club

- [x] 3.1 Mettre à jour `js/frais-km/generateur-abandon-pdf.js` (et l'appel depuis `frais-km-app.js`) pour accepter la configuration du club : conserver les visuels et mentions `La Chapelaine Handball` / `La Chapelle-sur-Erdre` par défaut, et pour `Porterie Handball` utiliser le logo `assets/img/logo-porterie-handball.png` en en-tête sobre en tons gris, un pied de page sobre, la mention `Porterie Handball` et `Fait à Nantes` ; vérifier en test Node que le PDF généré pour Porterie charge `logo-porterie-handball.png`, ne contient ni les visuels ni le nom de La Chapelaine, et indique `Fait à Nantes`.

## 4. Documentation, vérification visuelle et validation

- [x] 4.1 Mettre à jour `docs/architecture.md` pour documenter le choix du club bénéficiaire (`La Chapelaine Handball` / `Porterie Handball`) dans `Frais km` ; vérifier la cohérence avec les fichiers modifiés.
- [x] 4.2 Créer le fichier de session IA dans `.sessions/` conforme à `AGENTS.md`.
- [x] 4.3 Vérifier dans Chromium headless sur serveur local (`make servir`) le rendu de `#fkm-club-select`, du bandeau d'alerte dynamique et le chargement HTTP `200` de `assets/img/logo-porterie-handball.png`.
- [x] 4.4 Exécuter `make verifier` et `make openspec-verifier` et confirmer 0 erreur sur le lint Biome, la structure et la validation OpenSpec.

## Workflow follow-up

- Archiver le changement via `openspec-archive-change` après revue, vérification visuelle et fusion sur `main`.
