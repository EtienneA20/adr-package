# CLAUDE.md : `@etiennea20/adr-shape`

Complète le `CLAUDE.md` racine (à lire d'abord), puis lire `SKILLS.md` de ce package.
Besoin complet : `docs/specification.md`. Découpage en phases : `docs/plan.md`.
Décisions prises en cours de route : `docs/decisions.md` (une entrée datée par décision).

## Rôle

Bibliothèque pour **concevoir des objets à partir de profils 2D** dans une application web :
édition précise de tracés en millimètres, mesures et cotes, assemblage de pièces, volume
(épaisseur, profils de bord, sections), matériaux, aperçu 3D, configurateur par étapes et exports
de fabrication (SVG 1:1, DXF, gabarit imprimable, STL / GLB).

Elle est **générique** : aucune notion métier (couteau, lame, manche, émouture, guitare…) dans
`src/`. Les cas d'usage concrets n'existent que dans les démos et les guides de `apps/docs`.
Face à un besoin qui semble spécifique, chercher le concept générique sous-jacent (« émouture »
→ profil de bord appliqué à une plage de contour) ; si aucun n'existe, le besoin reste dans
l'application consommatrice.

Priorité : la qualité (API claire et stable, précision, performance, documentation). Le temps
n'est pas une contrainte.

## Build et points d'entrée

- tsup : ESM + CJS + types, `sideEffects: false`, peerDependencies `external`, comme
  `adr-react`.
- **Bannière `"use client"` uniquement sur les sous-chemins React** (`/react`, `/react-konva`,
  `/react-three`, `/mui`). Le cœur, `/schema`, `/mesh`, `/texture`, `/texture-node` et `/three`
  n'en ont pas : ils doivent rester appelables depuis un composant serveur, une Server Action,
  un Web Worker ou Node (ex. export SVG côté serveur). Deux configurations dans `tsup.config.ts`.
- Points d'entrée prévus (`exports` de package.json, `entry` de tsup.config.ts) :

| Spécificateur                        | Source                      | peerDependencies optionnelles                                             |
| ------------------------------------ | --------------------------- | ------------------------------------------------------------------------- |
| `@etiennea20/adr-shape`              | `src/index.ts`              | aucune                                                                    |
| `@etiennea20/adr-shape/schema`       | `src/schema/index.ts`       | `zod`                                                                     |
| `@etiennea20/adr-shape/mesh`         | `src/mesh/index.ts`         | aucune                                                                    |
| `@etiennea20/adr-shape/texture`      | `src/texture/index.ts`      | aucune                                                                    |
| `@etiennea20/adr-shape/texture-node` | `src/texture-node/index.ts` | `sharp`                                                                   |
| `@etiennea20/adr-shape/three`        | `src/three/index.ts`        | `three`                                                                   |
| `@etiennea20/adr-shape/react`        | `src/react/index.ts`        | (`react` obligatoire pour ce sous-chemin), `@etiennea20/adr-misc`         |
| `@etiennea20/adr-shape/react-konva`  | `src/react-konva/index.ts`  | `konva`, `react-konva`                                                    |
| `@etiennea20/adr-shape/react-three`  | `src/react-three/index.ts`  | `three`, `@react-three/fiber`, `@react-three/drei`                        |
| `@etiennea20/adr-shape/mui`          | `src/mui/index.ts`          | `@mui/material`, emotion, `@etiennea20/adr-react`, `@etiennea20/adr-misc` |

- Les dix sous-chemins existent dès la phase 0, vides (`export {}`) jusqu'à la phase qui les
  remplit (D-007). Chaque point d'entrée porte `@packageDocumentation` + `@module <nom>`.
- `pnpm build` enchaîne : `clean` (vide `dist/` : les deux configurations tsup tournent en
  parallèle, `clean: true` effacerait la sortie de l'autre), tsup, `scripts/check-dist.mjs`
  (chargement ESM et CJS de chaque sous-chemin, bannière `"use client"` présente uniquement
  sur les sous-chemins React, aucune peerDependency non prévue dans un sous-chemin pur),
  `size-limit` (budgets par usage dans `.size-limit.mjs`, D-022 : cœur sans les formats de
  fichier, chaque format, chaque sous-chemin ; peers ignorées), puis `build:skills`.
- **Règle des sous-chemins** (identique à `adr-react`) : une catégorie qui importe une
  peerDependency optionnelle n'est jamais réexportée par `src/index.ts`. `react` est lui aussi
  optionnel ici : le point d'entrée principal ne l'importe jamais. Imposé par `optionalPeers`
  dans `eslint.config.js`.
- Ajouter, renommer ou supprimer un sous-chemin = modifier ensemble `exports`, `entry`,
  `optionalPeers`, ce fichier, `SKILLS.md`, la portée des démos de `apps/docs` et
  `typedocPlugin`. Demander avant.

## Catégories prévues

| Dossier                 | Sous-chemin     | Contenu                                                                          |
| ----------------------- | --------------- | -------------------------------------------------------------------------------- |
| `src/errors/`           | principal       | `ShapeError` et ses codes stables (`EShapeErrorCode`)                            |
| `src/units/`            | principal       | Unités, conversions, tolérances (`EPSILON`, tolérance d'aplatissement)           |
| `src/vector/`           | principal       | Vecteurs 2D et leurs opérations                                                  |
| `src/transform/`        | principal       | Matrices affines 2D, droites (axes de symétrie)                                  |
| `src/bezier/`           | principal       | Segment cubique isolé : évaluation, découpe, aplatissement                       |
| `src/path/`             | principal       | Ancres, tracés, contours avec trous, positions, échantillonnage, aplatissement   |
| `src/create/`           | principal       | Création d'ancres, de tracés (polyligne, rectangle, arc, cercle, polygone)       |
| `src/measure/`          | principal       | Longueurs, aires, boîtes englobantes, distances, angles, plages de bord          |
| `src/validate/`         | principal       | Auto-intersections, orientation, trous, problèmes localisés                      |
| `src/edit/`             | principal       | Opérations d'édition pures (insertion, suppression, symétrie, congé, chanfrein…) |
| `src/boolean/`          | principal       | Réunion, soustraction, partie commune de contours, courbes coupées exactement    |
| `src/offset/`           | principal       | Décalage de contour (jointures, étranglements)                                   |
| `src/fit/`              | principal       | Simplification de polyligne et ajustement en cubiques                            |
| `src/snap/`             | principal       | Aimantation (grille, points, axes, angles) sans rendu                            |
| `src/selection/`        | principal       | Sélection ; déplacer, aligner, répartir, transformer, combiner, copier / coller  |
| `src/dimension/`        | principal       | Cotes : mesure, géométrie d'affichage, texte, cote pilotante                     |
| `src/reference/`        | principal       | Calques d'images de référence, calibration par deux points                       |
| `src/symmetry/`         | principal       | Édition symétrique : partenaire miroir d'une ancre, commande symétrisée          |
| `src/configurator/`     | principal       | Configurateur pur : étapes, statut, navigation, brouillon sérialisé              |
| `src/document/`         | principal       | Pièces, placements (assemblage), document, validation du document                |
| `src/serialize/`        | principal       | Sérialisation JSON déterministe                                                  |
| `src/command/`          | principal       | Commandes sérialisables, application et inverse exact                            |
| `src/history/`          | principal       | Historique annuler / refaire, regroupement des gestes                            |
| `src/io-svg/`           | principal       | Import / export SVG                                                              |
| `src/io-dxf/`           | principal       | Import / export DXF                                                              |
| `src/io-print/`         | principal       | Gabarit imprimable multipage avec calibration                                    |
| `src/volume/`           | principal       | Volume d'une pièce : plaque, profils de bord, loft, validation                   |
| `src/material/`         | principal       | Description des matériaux et motifs de surface, interface de catalogue           |
| `src/schema/`           | `/schema`       | Schémas Zod, validation, migrations                                              |
| `src/mesh/`             | `/mesh`         | Point d'entrée seul : réexporte les quatre catégories `mesh-*` suivantes         |
| `src/mesh-build/`       | `/mesh`         | Maillage des pièces et du document (plaque, profils, loft), coupe, hauteurs      |
| `src/mesh-data/`        | `/mesh`         | Maillage indexé, groupes de faces, fusion, transformation, analyse               |
| `src/mesh-export/`      | `/mesh`         | Exports STL (binaire, ASCII) et GLB                                              |
| `src/mesh-worker/`      | `/mesh`         | Maillage dans un Web Worker : exposition et client à promesses                   |
| `src/texture/`          | `/texture`      | Algorithmes sur tampons de pixels (raccord, normales, rugosité)                  |
| `src/texture-node/`     | `/texture-node` | Lecture / écriture de fichiers image avec `sharp`                                |
| `src/three/`            | `/three`        | `BufferGeometry`, matériaux PBR                                                  |
| `src/react/`            | `/react`        | Hooks headless : document, sélection, historique, vue, raccourcis, configurateur |
| `src/react-konva/`      | `/react-konva`  | `ShapeCanvas`, rendus 2D substituables, vue en coupe `SectionView`               |
| `src/react-three/`      | `/react-three`  | `ShapeViewer`                                                                    |
| `src/view-options/`     | `/react-three`  | Vues, orientation et projections, sans three (partagées avec `/mui`)             |
| `src/mui/`              | `/mui`          | Point d'entrée seul : réexporte les six catégories `mui-*` suivantes             |
| `src/mui-theme/`        | `/mui`          | Locale de l'interface (FR / EN, fusion), thème du canevas dérivé du thème MUI    |
| `src/mui-editor/`       | `/mui`          | `ShapeEditor`, `ShapeToolbar`, `ViewerControls`, `ViewCube`, `ViewerToolbar`…    |
| `src/mui-panels/`       | `/mui`          | Inspecteurs, arrangement, cotes, pièces, grille, calques, validation, export     |
| `src/mui-volume/`       | `/mui`          | `VolumePanel`, `EdgeProfileEditor`                                               |
| `src/mui-material/`     | `/mui`          | `MaterialPanel`, `MaterialPicker`                                                |
| `src/mui-configurator/` | `/mui`          | `ConfiguratorStepper`                                                            |

Catégories privées (`@internal`, non réexportées, dans la liste `PURE`) : `src/assert/`
(contrôles de paramètres, `itemAt` / `valueOf` à la place des assertions non nulles),
`src/least-squares/` (ajustement de Schneider), `src/polygon/` (intersections, enroulement,
aire de polygones), `src/id/` (ids séquentiels), `src/xml/` (lecteur XML sûr de l'import
SVG), `src/svg-path-data/` (attribut `d` de SVG), `src/io-shared/` (briques communes aux
formats de fichier : chaînage et imbrication des contours, ancres, dimensions SVG) et
`src/test-utils/` (générateurs fast-check et documents de test, exclus de la couverture).
`src/canvas-activation/` (activation au clic des canevas 2D et 3D, plein écran d'un élément ;
hors liste `PURE`, projet Vitest `dom`) sert à `/react-konva`, `/react-three` et `/mui`.

Catégories privées de `/mui` (hors liste `PURE`, couvertes par le glob `src/mui*/**` d'ESLint
et du projet Vitest `dom`) : `src/mui-icons/` (icônes au trait dessinées pour le package),
`src/mui-shared/` (`NumberField`, enveloppe de celui d'adr-react qui convertit les
longueurs et suit la locale ; garde d'erreurs `useGuardedAction` / `useExecuteSafely` ;
`RefusalText` ; cibles tactiles `TOUCH_TARGETS` ; cadre des panneaux `PanelSection`, repliable
dans un `PanelFold` ; `mergeSx`) et `src/mui-test-utils/`
(`renderInEditor`, réservé aux tests, exclu de la couverture). `/mui` est découpé en
catégories `mui-*` pour éviter les cycles d'import : `mui-theme` ← `mui-shared` ←
`mui-panels` / `mui-volume` / `mui-material` ← `mui-editor`. De même, `/mesh` est découpé
en catégories `mesh-*` (liste `PURE`, `STRICT_COVERAGE`) ; deux sont privées
(`src/mesh-field/` : champ de distance au bord, boucles du contour, polylignes des
traitements ; `src/mesh-triangulate/` : triangulation, insertion de points et d'isolignes,
raffinement) et les sous-algorithmes `@internal` de `mesh-build` ont leur propre dossier, non
réexporté.

Ce découpage est une proposition : il se valide en début de phase (voir `docs/plan.md`) et ses
évolutions sont notées dans `docs/decisions.md`. Si une catégorie dépasse une quinzaine
d'éléments, proposer de la diviser.

## Dépendances

Aucune n'est installée sans accord explicite (règle racine). Liste validée (D-006), **installée
au fil des phases** : chaque phase déclare et installe ce qu'elle utilise, rien avant.

| Paquet                                                                   | Rôle                                                                              | Phase |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ----- |
| `fast-check`, `size-limit`, `@size-limit/preset-small-lib`               | devDependencies (propriétés, tailles)                                             | 0 ✓   |
| `zod` (^4, catalog)                                                      | peerDependency optionnelle (`/schema`)                                            | 2 ✓   |
| `react`, `react-dom`, `konva`, `react-konva`, `jsdom`, Testing Library   | peer optionnelles + tests (`/react`, `/react-konva`)                              | 3 ✓   |
| `vitest-canvas-mock` ; `@playwright/test` (dans `apps/docs`)             | devDependencies : contexte 2D sous jsdom ; e2e de l'éditeur (D-028)               | 3 ✓   |
| `@mui/material` (^9), `@emotion/*`, `@etiennea20/adr-react` (≥ 0.7, < 1) | peer optionnelles (`/mui`) ; `@axe-core/playwright` dans `apps/docs` (audit)      | 4 ✓   |
| `@etiennea20/adr-misc` (≥ 0.8, < 1)                                      | peer optionnelle (`/react`, `/mui` : raccourcis, `interpolate`, D-068)            | 7.5 ✓ |
| `earcut` (seule `dependency` directe)                                    | triangulation avec trous (`/mesh`)                                                | 5 ✓   |
| `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`       | peer optionnelles (`/three`, `/react-three`) ; aussi dans `apps/docs`             | 5 ✓   |
| `sharp` (≥ 0.34, testé en 0.35)                                          | peer optionnelle (`/texture-node`) ; binaires `@img/*` sans script d'installation | 6 ✓   |

Toute peerDependency est aussi en devDependency pour les tests. Un paquet absent de cette liste
se demande, comme ailleurs dans le monorepo.

- Comme `adr-react` : pas de `@mui/icons-material` (icônes SVG embarquées dans la catégorie
  privée `src/mui-icons/`).
- Pour l'interface MUI, réutiliser d'abord `@etiennea20/adr-react/mui` et `/form` (thème,
  champs validés à la sortie `NumberField` / `TextCommitField` / `SliderField`,
  `TooltipIconButton`, `TitledSection`, confirmation, états vides…), et `@etiennea20/adr-misc`
  pour les utilitaires (`interpolate`, `findShortcut`). Un manque générique y est ajouté
  (phase 7.5, D-067) plutôt que recodé ici.

## Règles propres au package

### Géométrie

- **Unité interne unique : le millimètre.** Les conversions (pouces, pixels, points) ne se font
  qu'aux frontières (affichage, import, export).
- Repère mathématique (y vers le haut) ; la conversion vers le repère écran est faite
  uniquement dans `react-konva` et les exports qui l'exigent.
- Tolérances centralisées dans `src/units/`, jamais de valeur magique dispersée.
- Le cœur, `/schema`, `/mesh` et `/texture` sont **purs** : aucune mutation des entrées, aucun
  accès au DOM, à `window` ou au réseau ; utilisables dans un Web Worker et sous Node.
- Documents et pièces immuables : toute modification produit un nouvel objet (partage
  structurel des parties inchangées).
- Énumérations au format du monorepo : `EAnchorKind.CORNER`, `EEdgeProfileKind.CONCAVE`…

### Algorithmes et règles ESLint

- Complexité ≤ 10 et 60 lignes par fonction : découper les algorithmes géométriques en
  fonctions privées nommées et testées (un dossier `@internal` par sous-algorithme si besoin).
- Chaque algorithme non trivial cite sa référence (article, livre, nom de la méthode) dans un
  commentaire qui explique le **pourquoi** des choix (précision, stabilité numérique).

### Composants

- Headless dans `/react` et `/react-konva` : état exposé par des hooks, rendus substituables
  (fonctions de rendu par élément), apparence fournie par un objet de thème du canevas
  (`ICanvasTheme`) ; aucune couleur en dur.
- `/mui` : style par le thème MUI et `sx` uniquement, thème du canevas **dérivé** du thème MUI,
  mode clair / sombre via les variables du thème (règles d'`adr-react`). Tout composant public
  accepte `sx` (fusionné par `mergeSx`) ; un panneau passe par `PanelSection` et
  `IShapePanelProps`. `/mui` n'importe jamais three : il décrit la visionneuse par un type. Lire le skill
  `adr-ui-design` avant tout travail sur `/mui`.
- Textes affichés : français par défaut (comme `adr-react`), via un objet de locale complet et
  surchargeable ; une locale anglaise est fournie.
- Pas d'accès à `window` / `document` au chargement d'un module (SSR).
- Pureté imposée par ESLint : `no-restricted-globals` (`window`, `document`, `fetch`…) dans les
  catégories pures (liste `PURE` de `eslint.config.js`, à compléter avec toute nouvelle
  catégorie pure).

### Noms de l'API (D-064)

- Tout objet d'options est une interface exportée et nommée, jamais un type littéral en ligne.
- Options propres à une fonction : `I<Fonction>Options` (`ICreateArcPathOptions`,
  `IValidateContourOptions`) ; options d'une famille, partagées ou propres à un format :
  nommées par la famille (`IFlattenOptions`, `ISvgExportOptions`, `INormalMapOptions`).
- Hooks : `IUse<Hook>Options` et `IUse<Hook>Result`.
- Composants : props `I<Composant>Props` ; panneaux MUI suffixés `Panel`, `Inspector`,
  `List`, `Menu` ou `Editor`.
- Un renommage ou un retrait passe par `@deprecated` pendant au moins une version `minor` ; les
  ruptures directes (D-063) ont pris fin avec la publication.

### Erreurs

- Classes d'erreurs exportées avec un `code` stable (`EShapeErrorCode`) pour que l'application
  puisse les traduire ; message en français.
- La validation géométrique ne lève pas d'erreur : elle renvoie une liste de problèmes
  localisés (`IValidationIssue`) affichables dans l'éditeur.

### Données externes (D-069)

- Toute entrée non fiable (SVG, DXF, JSON, image) est bornée : taille, nombre d'éléments,
  coordonnées (`MAX_COORDINATE`), profondeur. Une valeur hors limites donne une `ShapeError` ou
  un avertissement documentés, jamais `RangeError`, boucle sans fin ni `NaN`.
- Pas de `push(...liste)` ni de récursion dont la profondeur dépend de l'entrée, pas de coût
  quadratique sans borne. Un cas hostile trouvé devient un test.

## Publication

Publié en `0.x` depuis la phase 8 (D-070), par le flux commun (changeset, PR « chore: version des
packages », `release.yml`). Jusqu'à la `1.0.0`, décidée après un usage réel :

- `patch` pour un correctif, `minor` pour un ajout **ou une rupture** de l'API (règle SemVer des
  versions 0.x), la rupture étant décrite en tête du changeset ; jamais `major` sans accord.
- Un document enregistré reste lisible : tout changement du schéma incrémente `SCHEMA_VERSION` et
  ajoute une migration testée à `/schema`.

## Tests

- Règles racine (Vitest, noms en français, un fichier à côté de chaque élément, seuil 90 %).
- Seuil relevé à **100 %** (lignes, fonctions, branches) pour toutes les catégories
  géométriques du cœur (privées comprises), les formats de fichier, `src/material`,
  `src/schema`, `src/mesh-*`, `src/texture` et `src/texture-node` (liste
  `STRICT_COVERAGE` de `vitest.config.ts`, à compléter avec toute nouvelle catégorie).
- **Tests par propriétés** (`fast-check`) obligatoires pour la géométrie : invariants listés
  dans `docs/specification.md` (§ 13).
- Environnements : projets Vitest `node` (catégories pures) et `dom` (`/react`, `/react-konva`,
  `/mui` : jsdom, `vitest.setup.ts` avec jest-dom, `vitest-canvas-mock` et nettoyage). Konva
  fonctionne sous jsdom (inspection par `Konva.stages`) ; jsdom n'a pas `ResizeObserver`
  (`vi.stubGlobal`). Le rendu réel est testé en e2e dans `apps/docs` (Playwright).
- Benchmarks `vitest bench` (`pnpm bench`) pour l'aplatissement, la validation et le
  maillage, avec budgets documentés dans `docs/specification.md` (§ 11). Chaque `*.bench.ts`
  importe le package **par son nom** (code construit dans `dist/` ; `paths` de
  `tsconfig.json` le ramène aux sources pour le typage) et vérifie son budget.

## Documentation (`apps/docs`)

- Couleur de la section : violet (`EAdrAccent.SHAPE`, tokens `--adr-shape*`, D-009).
- Section `docs/shape/` : présentation, guides par concept, une page par composant avec démo
  live (comme adr-react), référence API générée par typedoc pour les sous-chemins non React,
  page « Skill Claude Code ».
- Ajouter chaque sous-chemin d'`adr-shape` à `src/theme/ReactLiveScope` (sauf `/texture-node`)
  dans la phase où il exporte son premier élément : un module vide y fait échouer ESLint
  (`import-x/namespace`).
- Konva et WebGL ne s'exécutent pas au rendu serveur de Docusaurus : envelopper les démos dans
  `BrowserOnly`.
- Démos de référence : couteau, corps de guitare, plaque découpée (`docs/specification.md`,
  § 1). Ce sont les **seuls** endroits où apparaît du vocabulaire métier.

## Élément de référence

`src/path/` pour le code pur du cœur, `src/react-konva/shape-canvas/` pour les composants
headless et `src/mui-panels/` pour les panneaux MUI.
