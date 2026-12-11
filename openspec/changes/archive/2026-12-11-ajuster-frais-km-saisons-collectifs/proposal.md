# Proposition

## Pourquoi

Le module Frais km mélange actuellement les rencontres de plusieurs saisons sportives (2025/2026 et 2026/2027) tout en inscrivant `2026/2027` en dur dans la déclaration Word, affiche des tournois et triangulaires non pertinents pour la déclaration des frais, et éclate les catégories jeunes en de multiples puces par niveau ou poule (par exemple `U15F D1`, `U15F D6`, `U15F-1`, `U15F-2`), ce qui complique le filtrage pour les bénévoles.

## Modifications

- Exclure dans le module `Frais km` (sans modifier `Com Hebdo`) les tournois École de hand, les tournois de détection et les triangulaires (y compris les triangulaires de coupe), tout en conservant les tours de Coupe Pays de la Loire comportant le mot « tournoi » dans leur intitulé de poule.
- Filtrer les rencontres à partir de l'année civile `2026` et, lorsque plusieurs années civiles (`>= 2026`) sont présentes dans les fichiers chargés, demander à l'utilisateur de sélectionner l'année civile pour laquelle générer l'attestation.
- Ajouter une gestion multi-saisons (de septembre à juin, avec exclusion des mois de juillet et août) sous forme de puces cumulables, la saison la plus récente étant sélectionnée par défaut, filtrant les collectifs/catégories disponibles et alimentant dynamiquement la saison du document généré.
- Regrouper les puces de sélection des collectifs jeunes par catégorie (`U11F`, `U11M`, `U12M`, `U13F`, `U14M`, `U15F`, `U16M`, `U17F`, `U19M`, etc.) tout en conservant les collectifs Séniors séparés (`SF-1`, `SF-2`, `SM-1` à `SM-4`).
- Enrichir la colonne « Collectif » du tableau (et du document généré) pour afficher clairement le collectif / la poule (et pour les Séniors la poule ou le tour de coupe plutôt que la désignation courte), le nom court de notre équipe et la compétition en coupe, afin que l'utilisateur identifie sans ambiguïté quel collectif jouait chaque match.
- Remplacer la génération Word (`.docx`) par la génération directe d'un document PDF (`.pdf`) sobre en tons gris via `jsPDF` et `jsPDF-AutoTable` (CDN), intégrant l'en-tête et le pied de page officiels du club.
- Ajouter un bandeau d'alerte bien visible dans l'interface précisant que le document doit être signé et envoyé au club (P.A. Dewitte par mail ou message) avec le scan de la carte grise, et que le club décline toute responsabilité en cas de mauvais usage pour la déclaration fiscale.

## Capacités

### Nouvelles capacités

Aucune.

### Capacités modifiées

- `frais-km/abandon-frais` : filtrage à partir de 2026 avec sélection d'année civile si multiple, filtrage multi-saisons (septembre à juin), exclusion des tournois et triangulaires (hors Coupe PDLL), regroupement des collectifs jeunes par catégorie (Séniors séparés), affichage détaillé par match (poule pour les Séniors), remplacement du `.docx` par un `.pdf` et ajout du bandeau d'alerte/non-responsabilité.

## Impact

- `index.html` et `css/style.css` : sélecteur conditionnel d'année civile, section multi-saisons, bandeau d'alerte visible `.fkm-alert-envoi`, bouton PDF et mise en forme détaillée du collectif.
- `js/frais-km/frais-km-app.js` : filtrage `>= 2026`, saisonnier, exclusion des tournois/triangulaires, regroupement jeunes et sélection indépendante par saison, affichage des poules Séniors et déclenchement du générateur PDF.
- `js/frais-km/generateur-abandon-pdf.js` et `ressources/frais-km/` : remplacement de `generateur-abandon-docx.js` et du `.docx` par un générateur PDF (`jsPDF` + `jsPDF-AutoTable` via CDN) utilisant `entete-chapelaine.jpg` et `pied-de-page-chapelaine.jpg`.
- `docs/architecture.md` et `openspec/specs/frais-km/abandon-frais/spec.md` : mise à jour de la documentation et de la spécification.
- Aucun impact sur `Com Hebdo` ni backend ; tout reste 100 % côté client.
