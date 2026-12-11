# Design

## Context

Le module `Frais km` (`js/frais-km/frais-km-app.js`) agrège actuellement sans distinction temporelle les 8 exports CSV de `assets/csv/`, conserve une logique de regroupement des tournois héritée des tournois de détection, expose autant de puces que de libellés `nomPoule()` ou poules brutes (particulièrement verbeux sur la saison 2025/2026 non couverte par `POULES` dans `js/com-hebdo/competitions.js`), et génère un `.docx` avec `'2026/2027'` en dur. Voir `proposal.md` pour la motivation et les objectifs fonctionnels.

## Goals / Non-Goals

**Goals:**
- Exclure uniquement dans `Frais km` les tournois École de hand, tournois de détection et triangulaires (y compris triangulaires de coupe), tout en conservant les tours de Coupe Pays de la Loire contenant le mot « tournoi ».
- Filtrer à partir de l'année civile `2026` et proposer un sélecteur conditionnel si plusieurs années civiles (`>= 2026`) sont disponibles.
- Introduire une gestion multi-saisons (septembre à juin) avec sélection cumulable par puces et sélection indépendante des collectifs par saison.
- Regrouper les collectifs jeunes par catégorie (`U11F`…`U19M`) tout en conservant les collectifs Séniors séparés (`SF-1`, `SF-2`, `SM-1`…`SM-4`).
- Rendre chaque ligne de déplacement lisible via le collectif/poule (la poule ou le tour de coupe pour les Séniors), le nom court de notre équipe et la compétition en coupe.
- Remplacer l'export Word (`.docx`) par un export PDF (`.pdf`) sobre en tons gris et afficher un bandeau d'alerte bien visible (envoi signé à P.A. Dewitte + scan carte grise + clause de non-responsabilité) dans l'interface.

**Non-Goals:**
- Ne pas modifier le comportement de `Com Hebdo` (`js/com-hebdo/competitions.js`, `data-cleaner.js`, `data-extractor.js`).
- Ne pas introduire de backend, de stockage serveur ni de bundler (`package.json`).

## Decisions

### 1. Exclusion ciblée des tournois et triangulaires (`estTournoiOuTriangulaireExclu`)
Dans `js/frais-km/frais-km-app.js`, avant le dédoublonnage et la résolution géographique d'une rencontre, une fonction pure `estTournoiOuTriangulaireExclu(poule, competition)` normalise (NFD sans accents, minuscules) les colonnes `poule` et `competition` et exclut la ligne si :
- `poule` ou `competition` contient `triangulaire` ;
- `competition` contient `ecole de hand` ou `tournoi` ;
- `poule` contient `tournoi` **et** `competition` ne contient pas `coupe`.

*Alternative écartée* : réutiliser `DataCleaner.isTournoi(collectif, poule)` — écartée car `isTournoi` exclurait aussi `COUPE PDLL FEM REGION ; 1/4 FINALE TOURNOI 1` et ignore les triangulaires. Ce choix isole la règle métier dans `Frais km` sans affecter `Com Hebdo`.

### 2. Gestion multi-saisons septembre → juin (`determinerSaison`)
Une fonction `determinerSaison(dateObj)` retourne :
- `${annee}/${annee + 1}` pour `mois >= 9` (septembre à décembre) ;
- `${annee - 1}/${annee}` pour `mois <= 6` (janvier à juin) ;
- `null` pour juillet (`7`) et août (`8`), ce qui exclut les éventuelles rencontres hors saison.

L'état du module maintient `ANNEE_CIVILE_MIN = 2026` (toute rencontre avant le 01/01/2026 est écartée dès l'extraction), `anneesDisponibles` (années civiles distinctes `>= 2026`, triées décroissantes), `anneeSelectionnee`, `saisonsDisponibles` (triées décroissantes pour l'année civile active), `saisonsSelectionnees` (`Set`, initialisé par défaut avec la saison la plus récente de l'année active), `collectifsDisponiblesParSaison` (`Map<string, string[]>`) et `collectifsSelectionnesParSaison` (`Map<string, Set<string>>`).
- Dans `index.html`, une carte conditionnelle masquée par défaut (`#fkm-annee-card` avec `.hidden`, contenant `#fkm-annees-pills`) s'affiche uniquement si `anneesDisponibles.length > 1` pour imposer le choix de l'année civile de l'attestation ; si une seule année civile est présente (`[2026]`), elle est sélectionnée automatiquement.
- Dans `index.html`, une carte dédiée (`.fkm-card`) insérée avant la sélection des collectifs expose les puces `#fkm-saisons-pills` ainsi que les boutons « Toutes les saisons » (`#fkm-btn-toutes-saisons`) et « Effacer la sélection » (`#fkm-btn-aucune-saison`).
- Dans la carte de sélection des collectifs (`#fkm-collectifs-pills` avec conteneur `.fkm-collectifs-groups`), chaque saison active dispose de son propre groupe `.fkm-saison-group` avec ses boutons rapides locaux (« Tous » / « Effacer ») et ses puces dont les compteurs reflètent uniquement cette saison et l'année civile active.
- Le filtrage du tableau (`obtenirDeplacementsFiltres()`) vérifie l'année civile active et le couple exact `(d.saison, d.categorieFiltre)`. Un bénévole ayant suivi `U12M` en `2025/2026` et `U14M` en `2026/2027` (sur l'année civile 2026) ne voit donc que ces deux combinaisons, sans croisement.
- Dans `js/frais-km/generateur-abandon-pdf.js`, le libellé de saison/année est calculé dynamiquement à partir des saisons distinctes des déplacements cochés et de l'année civile sélectionnée (ex. `'2025/2026 & 2026/2027 — Année civile 2026'`).

### 3. Regroupement des collectifs jeunes vs Séniors séparés (`determinerCategorieFiltre`)
Les puces de collectifs utilisent une clé de filtrage `categorieFiltre` calculée par `determinerCategorieFiltre(collectif, poule, competition)` :
1. **Jeunes** : recherche de `\b(U\d+[FM])(?:PL|[-_\s]|$)` (insensible à la casse) dans `collectif`, puis `poule`, puis `competition` (ex. `U15F-1`, `U15F D1`, `U15F D6`, `U19MPL ; POULE A` → `U15F`, `U19M`).
2. **Séniors mappés** : si `collectif` correspond à `^S[FM]-\d+`, conserver tel quel (`SF-1`, `SF-2`, `SM-1`…`SM-4`).
3. **Repli Séniors pour saisons antérieures** : lorsque `num poule` d'une saison antérieure n'est pas dans `POULES` (ex. `HONFPL; POULE B`, `1DTM - POULE BASSE B`, `3DTM - POULE 1`), mapper sur les collectifs Séniors via `competition`/`poule` normalisés (`honfpl`/`hfpl` → `SF-1`, `d1fpl` → `SF-2`, `hmpl` → `SM-1`, `1dtm` → `SM-2`, `2dtm` → `SM-3`, `3dtm` → `SM-4`).
4. **Repli général** : conserver `collectif` (ex. `TP-F`).

Le tri `comparerCollectifs` ordonne les catégories jeunes par âge croissant (puis `F` avant `M`), suivies des Séniors (`SF-1`, `SF-2`, `SM-1`…`SM-4`).

### 4. Identification du collectif jouant chaque match
Pour lever toute ambiguïté après regroupement (et lorsque la désignation courte Sénior `SF-1`/`SM-2` varie d'une saison à l'autre ou qu'un `num poule` change de club), chaque déplacement stocke :
- `collectif` : pour les Séniors, la **poule** (`pouleBrute`, ex. `HONFPL; POULE B`, `1DTM - POULE BASSE B`, `2DTM - POULE 2`) ou le tour de coupe (`COUPE PDLL FEM REGION ; 1/4 FINALE TOURNOI 1` ou `${libelleCoupe} — ${pouleBrute}`) plutôt que la désignation courte (`SF-1`…`SM-4`), afin de rester explicite d'une saison à l'autre ; pour les jeunes, le libellé issu de `nomPoule(...)` (`U15F D1`, `U15F-1`, `U15F - PRE REGION POULE A`…).
- `notreEquipe` : nom court obtenu par `formaterNomNotreEquipe(notreEq.nom, notreEq.num)` qui supprime les préfixes de compétition GestHand (`U15F44C -`, `PRU15F44C-`, `1DTM44C -`, etc.), les suffixes d'alliance (`* ALLIANCE PORTES DE L'ERDRE`, `* ALLIANCE ERDRE ET GESVRES`, `*PE`) et met en forme le club et le numéro d'équipe (`La Chapelaine`, `La Chapelaine 1`, `La Chapelaine 2`, `Porterie`, `Porterie 1`, `HBC Gesvres`…) ;
- `detailCollectif` : pour les Séniors, `notreEquipe` (la poule étant déjà le libellé principal) ; pour les jeunes, `notreEquipe` + précision de poule ou coupe si différente de `collectif`.

Dans le tableau HTML (`afficherTableauDeplacements()`), la colonne « Collectif » affiche le badge principal (`collectif` ou `poule` selon disponibilité) accompagné sur une seconde ligne discrète du nom court de notre équipe et de la précision de poule/coupe. Dans le document PDF (`generateur-abandon-pdf.js`), la colonne `Collectif / Poule` reprend `collectifDocx` (`${collectif} (${detailCollectif})`).

### 5. Génération PDF, charte officielle et bandeau d'alerte (`generateur-abandon-pdf.js`)
- Les visuels officiels du club (`ressources/frais-km/entete-chapelaine.jpg` et `pied-de-page-chapelaine.jpg`) extraits du modèle initial sont préchargés en base64 via `fetch` + `FileReader` pour habiller le PDF A4 généré en tons gris sobres (`[68, 74, 84]` pour l'en-tête de tableau, `[245, 246, 248]` pour l'encadré récapitulatif) par `jsPDF` et `jsPDF-AutoTable` (chargés dynamiquement via CDN `jsdelivr`).
- Une fonction `nettoyerTextePdf(texte)` remplace les caractères hors encodage WinAnsi (`≤`, `≥`, `→`, `’`, `œ`, espaces insécables) afin d'éviter toute corruption visuelle dans la police Helvetica standard.
- Un bandeau d'alerte `.fkm-alert-envoi` (`role="alert"`) dans `.fkm-recap-card` de l'interface web (sans l'ajouter dans le PDF) indique en ton alerte très visible :
  - le document doit être signé et envoyé au club (P.A. Dewitte par mail ou message) avec le scan de la carte grise ;
  - le club ne prend aucune responsabilité et ne peut être tenu responsable d'un mauvais usage de ce document pour la déclaration fiscale.

### 6. Repli hors-ligne
Le calcul des saisons, l'exclusion des tournois/triangulaires, le regroupement des catégories et le chargement des CSV embarqués s'exécutent intégralement dans le navigateur sans appel réseau externe. En cas d'indisponibilité de `api-adresse.data.gouv.fr` lors d'un recalcul d'adresse personnalisé, le repli existant sur `COORD_COUTANCIERE` reste inchangé. Si le chargement des images d'en-tête/pied de page échoue, le générateur PDF bascule sur un bandeau texte vectoriel sans bloquer le téléchargement ; en cas d'indisponibilité des CDN `jsPDF`, une erreur explicite est signalée à l'utilisateur.

## Risks / Trade-offs

- **Réutilisation d'un `num poule` d'une saison à l'autre dans `POULES`** → En 2025/2026 et 2026/2027, certains `num poule` (ex. `F624450051`) désignent des clubs différents de l'alliance. Afficher systématiquement `notreEquipe` et la poule/compétition à côté du libellé de collectif évite toute confusion pour le bénévole, sans modifier `js/com-hebdo/competitions.js`.
- **Libellés de compétitions ou catégories futurs non standardisés** → Si une nouvelle compétition jeune ou sénior utilise un format inédit dans GestHand, le repli retourne le libellé `collectif` brut plutôt que de perdre des matchs.
- **Sélection de cases cochées lors d'un changement de filtre saison** → Comme pour le filtrage par collectifs, `obtenirDeplacementsCoches()` ne retient que les déplacements cochés appartenant aux saisons **et** collectifs actuellement actifs, évitant d'inclure des matchs masqués dans le calcul ou le `.docx`.
