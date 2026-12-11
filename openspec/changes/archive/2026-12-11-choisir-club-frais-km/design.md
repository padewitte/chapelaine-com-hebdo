# Design

## Context

Le module `Frais km` (`index.html`, `js/frais-km/distances-clubs.js`, `js/frais-km/frais-km-app.js`, `js/frais-km/generateur-abandon-pdf.js`) cible aujourd'hui exclusivement La Chapelaine Handball. Voir `proposal.md` pour l'objectif fonctionnel : permettre aux bénévoles de choisir entre **La Chapelaine Handball** et **Porterie Handball** et adapter en conséquence l'adresse par défaut, le contact dans le bandeau d'alerte et l'habillage du PDF généré.

## Goals / Non-Goals

**Goals:**
- Offrir un choix simple et immédiat du club bénéficiaire (`La Chapelaine Handball` par défaut, `Porterie Handball`).
- Basculer l'adresse de départ par défaut et recalculer automatiquement les distances aller-retour si l'utilisateur n'a pas saisi d'adresse personnalisée.
- Adapter dynamiquement le bandeau d'alerte `.fkm-alert-envoi` (`P.A. Dewitte` / `La Chapelaine Handball` vs `Grégoire Decamp` / `Porterie Handball`).
- Adapter l'en-tête, le pied de page, les mentions d'association et la ville de signature dans le PDF généré (tout en conservant les tons gris sobres).

**Non-Goals:**
- Ne pas filtrer les matchs ou collectifs affichés selon le club sélectionné : tous les matchs de l'alliance restent accessibles.
- Ne pas modifier les autres modules (`Com Hebdo`, `Attestations`) ni ajouter de backend.

## Decisions

### 1. Configuration centralisée des clubs (`CLUBS_FRAIS_KM`)
Dans `js/frais-km/distances-clubs.js`, exposer les constantes de départ pour Porterie Handball à côté de La Coutancière :
- `ADRESSE_JEAN_JAHAN_DEFAUT = 'Salle Jean Jahan, 509 route de Saint-Joseph de la Porterie, 44300 Nantes'`
- `COORD_JEAN_JAHAN = { lat: 47.2695, lon: -1.5165 }` (déjà référencé pour le club `6244021` dans `CLUBS_GEO_PAR_NUM`).

Dans `js/frais-km/frais-km-app.js`, définir un dictionnaire `CLUBS_FRAIS_KM` indexé par identifiant (`chapelaine`, `porterie`) contenant :
- `id` (`'chapelaine'` | `'porterie'`), `nom` (`'La Chapelaine Handball'` | `'Porterie Handball'`),
- `adresseDefaut`, `coordDefaut`, `libelleBoutonReset` (`'La Coutancière'` | `'Salle Jean Jahan'`),
- `villeSignature` (`'La Chapelle-sur-Erdre'` | `'Nantes'`),
- `contactEnvoi` (`'P.A. Dewitte'` | `'Grégoire Decamp'`),
- `logoPdf` (`null` pour La Chapelaine qui utilise ses images en-tête/pied de page, `'assets/img/logo-porterie-handball.png'` pour Porterie),
- `utiliseBanniereChapelaine` (`true` | `false`).

*Alternative écartée* : dupliquer le module ou maintenir des `if/else` dispersés dans le HTML et le PDF — une table `CLUBS_FRAIS_KM` garantit un traitement uniforme.

### 2. Sélecteur de club et gestion de l'adresse personnalisée
- Dans `index.html`, au début du formulaire `#module-frais-km` (`.fkm-form-grid`), ajouter un champ pleine largeur (`.fkm-field--full`) contenant un sélecteur segmenté / puces ou `<select id="fkm-club-select">` (`La Chapelaine Handball` / `Porterie Handball`). Un `<select id="fkm-club-select">` s'intègre directement dans la grille du formulaire existant (à l'image de `#fkm-vehicule-select`) et reste accessible au clavier.
- L'état maintient `clubSelectionne: 'chapelaine'` et `adressePersonnalisee: false` :
  - Lors de la saisie manuelle dans `#fkm-adresse` (si la valeur diffère des adresses par défaut connues) ou après clic sur `Recalculer les km` avec une adresse personnalisée, `adressePersonnalisee = true`.
  - Lors du clic sur le bouton de réinitialisation `#fkm-btn-reset-adresse` (dont le libellé s'adapte à `club.libelleBoutonReset`), `adressePersonnalisee = false`, l'adresse revient à `club.adresseDefaut` et les distances sont recalculées hors-ligne avec `club.coordDefaut`.
  - Lors du changement de club dans `#fkm-club-select` :
    - Mise à jour du label d'adresse, du texte du bouton `#fkm-btn-reset-adresse`, du contact `#fkm-alerte-contact` et du nom d'association `#fkm-alerte-club` dans le bandeau `.fkm-alert-envoi`.
    - Si `!etat.adressePersonnalisee`, mise à jour de `#fkm-adresse`, `etat.coordDepart = { ...club.coordDefaut }`, recalcul immédiat des `kmAr` de tous les déplacements depuis `etat.coordDepart`, mise à jour de `#fkm-adresse-statut`, du tableau et du récapitulatif (sans appel réseau).

### 3. Habillage du PDF selon le club (`generateur-abandon-pdf.js`)
La fonction `genererDocumentAbandonPdf(parametres)` accepte un objet `club` (avec repli sur La Chapelaine Handball si omis) :
- **Mode La Chapelaine (`club.utiliseBanniereChapelaine === true`)** : conserve le comportement actuel (`entete-chapelaine.jpg` en haut de la page 1, `pied-de-page-chapelaine.jpg` en bas de chaque page).
- **Mode Porterie Handball (`club.utiliseBanniereChapelaine === false`)** :
  - Précharge `assets/img/logo-porterie-handball.png` en Data URL PNG (dimensions `634×729`, ratio `0.870`).
  - Sur la page 1, dessine un en-tête sobre en tons gris : le logo Porterie Handball à gauche (`14, 10, 20, 23` mm), le titre `PORTERIE HANDBALL` en gras anthracite et l'adresse du gymnase (`Salle Jean Jahan — 509 route de Saint-Joseph de la Porterie, 44300 Nantes`) à droite du logo, suivis d'un filet gris horizontal à `y = 36` mm (`y` corps démarre à `43` mm).
  - Sur toutes les pages, dessine un pied de page sobre en tons gris (filet fin gris à `278` mm, mention `Porterie Handball - Nantes` à gauche et `Page X / Y` à droite à `284` mm), sans les images de La Chapelaine.
- **Textes du PDF** : toutes les occurrences de `La Chapelaine Handball` (déclaration expresse BOI-IR-RICI-250-20, cadre réservé au club) utilisent `nomClub`, et la mention de signature utilise `Fait à ${villeSignature}, le ${dateDuJour}`. Le nom du fichier inclut un préfixe ou reste `abandon_frais_km_${clubClean}_${suffixe}${suffixeAnnee}.pdf`.

### 4. Repli hors-ligne
Le changement de club, la bascule sur `COORD_JEAN_JAHAN` / `COORD_COUTANCIERE` et le recalcul des distances A/R fonctionnent 100 % hors-ligne. Si le chargement du logo PNG de Porterie échoue, l'en-tête bascule automatiquement sur un bloc typographique gris `PORTERIE HANDBALL` sans bloquer la génération du PDF.

## Risks / Trade-offs

- **Cohérence du bouton de réinitialisation si l'utilisateur personnalise son adresse** → Le suivi booléen `adressePersonnalisee` (réinitialisé uniquement par `#fkm-btn-reset-adresse` ou lorsque le champ redevient vide/égal à une adresse par défaut) évite d'écraser une adresse personnelle saisie par le bénévole lors d'un changement de club.
- **Dimensions du logo PNG de Porterie Handball dans jsPDF** → L'image `634×729` (ratio `0.870`) est insérée avec largeur `20 mm` et hauteur `23 mm` (`20 / 0.870 = 22.99`), préservant les proportions sans déformation.
