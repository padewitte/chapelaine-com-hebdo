# Proposition

## Pourquoi

Le module Frais km associe actuellement toute déclaration d'abandon de frais exclusivement à La Chapelaine Handball (adresse de départ à La Coutancière, contact P.A. Dewitte, visuels officiels La Chapelaine). Or les équipes de l'alliance impliquent également des bénévoles rattachés à **Porterie Handball**, qui doivent pouvoir éditer leur attestation au nom et au logo de Porterie Handball en s'adressant à Grégoire Decamp.

## Modifications

- Ajouter un sélecteur de club bénéficiaire dans le module `Frais km` permettant de choisir entre **La Chapelaine Handball** (par défaut) et **Porterie Handball**, sans filtrer les matchs de l'alliance affichés dans la liste.
- Adapter dynamiquement l'adresse de départ par défaut lors du choix du club :
  - **La Chapelaine Handball** : `La Coutancière, Allée des Favrières, 44240 La Chapelle-sur-Erdre`.
  - **Porterie Handball** : `Salle Jean Jahan, 509 route de Saint-Joseph de la Porterie, 44300 Nantes`, avec recalcul automatique des distances aller-retour si l'utilisateur n'a pas saisi d'adresse personnalisée.
- Adapter le bandeau d'alerte de l'interface (`P.A. Dewitte` et `La Chapelaine Handball` vs `Grégoire Decamp` et `Porterie Handball`).
- Adapter le PDF généré selon le club choisi : pour `Porterie Handball`, utiliser son logo officiel (`assets/img/logo-porterie-handball.png`) dans un en-tête sobre en tons gris (sans l'en-tête ni le pied de page de La Chapelaine), remplacer les mentions de l'association par `Porterie Handball` et indiquer `Fait à Nantes`.

## Capacités

### Nouvelles capacités

Aucune.

### Capacités modifiées

- `frais-km/abandon-frais` : ajout du choix du club bénéficiaire (`La Chapelaine Handball` / `Porterie Handball`), adaptation de l'adresse de départ par défaut, du contact dans le bandeau d'alerte (`P.A. Dewitte` / `Grégoire Decamp`) et du logo, des mentions d'association et de la ville dans le PDF généré.

## Impact

- `index.html` et `css/style.css` : ajout du sélecteur de club dans `#module-frais-km` et identifiants dynamiques dans le bandeau d'alerte `.fkm-alert-envoi`.
- `js/frais-km/distances-clubs.js` : ajout des constantes de départ par défaut pour `Porterie Handball` (`ADRESSE_JEAN_JAHAN_DEFAUT`, `COORD_JEAN_JAHAN`).
- `js/frais-km/frais-km-app.js` : configuration des clubs (`La Chapelaine Handball` / `Porterie Handball`), suivi de l'adresse personnalisée, mise à jour dynamique de l'UI/alerte et passage du club choisi au générateur PDF.
- `js/frais-km/generateur-abandon-pdf.js` : en-tête/pied de page adaptés au club sélectionné (`entete-chapelaine.jpg` + `pied-de-page-chapelaine.jpg` vs logo `assets/img/logo-porterie-handball.png` en tons gris), nom d'association et ville de signature dynamiques.
- `docs/architecture.md` et `openspec/specs/frais-km/abandon-frais/spec.md` : mise à jour de la documentation et de la spécification.
- Aucun backend ni dépendance externe supplémentaire ; fonctionnement 100 % côté client préservé.
