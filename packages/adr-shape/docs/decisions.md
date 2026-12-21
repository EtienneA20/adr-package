# Décisions : `@etiennea20/adr-shape`

Une entrée datée par décision structurante : contexte, choix, alternatives écartées, statut.

## D-001 : langue de la documentation publique (2026-12-11, validée le 2026-12-13)

- Contexte : Etienne souhaitait une documentation publique en anglais pour toucher d'autres
  développeurs ; le monorepo impose le français (README, `SKILLS.md`, pages de doc, messages
  d'erreur), et ses scripts analysent `SKILLS.md` avec des libellés français.
- Choix par défaut en attendant : **français partout**, comme les autres packages.
- Alternative : README et section `docs/shape/` en anglais, `SKILLS.md`, TSDoc et erreurs en
  français (les scripts restent compatibles, mais la doc devient bilingue).
- Statut : tranché le 2026-12-13 : documentation « comme les autres packages », donc **français
  partout**.

## D-002 : nom du package (2026-12-11, validée)

- `@etiennea20/adr-shape`.

## D-003 : un seul package à sous-chemins (2026-12-11, validée)

- Un package npm, un sous-chemin par groupe de peerDependencies optionnelles, sur le modèle
  d'`adr-react`. Alternatives écartées : deux ou trois packages séparés.

## D-004 : composants headless + interface MUI (2026-12-11, validée)

- Hooks et canevas sans style imposé (`/react`, `/react-konva`, `/react-three`), interface prête
  à l'emploi dans `/mui` qui s'appuie sur `adr-react`.

## D-005 : développement indépendant du site de coutellerie (2026-12-11, validée)

- adr-shape est développé et publié comme un projet à part ; l'intégration éventuelle dans le
  site de coutellerie se fera plus tard, sur une branche dédiée de ce site.

## D-006 : dépendances installées au fil des phases (2026-12-13, validée)

- Contexte : la phase 0 devait valider la liste des dépendances du `CLAUDE.md` du package.
- Choix : liste validée, mais chaque phase n'installe que ce qu'elle utilise (tableau
  « Dépendances » du `CLAUDE.md`). Phase 0 : `fast-check`, `size-limit`,
  `@size-limit/preset-small-lib` (devDependencies).
- Alternative écartée : tout installer dès la phase 0 (installation lourde inutilisée : three,
  drei, sharp et son binaire natif).

## D-007 : sous-chemins créés vides dès la phase 0 (2026-12-13, validée)

- Choix : les dix sous-chemins (`exports`, tsup, typedoc, portée des démos) existent dès la
  phase 0 avec un `index.ts` vide ; le build valide ainsi les deux configurations tsup.
- Alternatives écartées : créer chaque sous-chemin dans sa phase ; un export temporaire par
  sous-chemin (API factice à retirer).

## D-008 : publication retenue jusqu'à la phase 8 (2026-12-13, validée)

- Contexte : la PR « chore: version des packages » est commune ; un changeset `minor` en
  phase 0 publierait un package vide à la prochaine release d'un autre package.
- Choix : `@etiennea20/adr-shape` dans `ignore` de `.changeset/config.json`, un changeset vide
  par PR ; la phase 8 retire `ignore` et ajoute le changeset `minor`.
- Alternatives écartées : publier en 0.x dès la phase 0 ; `private: true` (les scripts de
  skills et `check:skills` ignorent les packages privés).

## D-009 : couleur de section violette (2026-12-13, validée)

- Choix : accent `EAdrAccent.SHAPE` ajouté à `adr-react` (changeset `minor`), au skill
  `adr-ui-design` et à `apps/docs`. Clair : `#6b3fb0` (texte 6,6:1 sur `--adr-bg`), survol
  `#5c3598`, teinté `#ece4f6`, texte sur l'aplat `#fff`. Sombre : `#b69cf2` (7,9:1), survol
  `#c4aff5`, teinté `#2a2238`, texte sur l'aplat `#171412`.
- Le violet reste distinct du bleu d'adr-react (teinte ~265° contre ~217°).

## D-010 : budgets de taille provisoires (2026-12-13, en attente ; cœur précisé par D-022)

- Seul le budget du cœur est fixé par la spécification (< 25 kB minifié + gzip). Les autres
  budgets de `.size-limit.mjs` (sous-chemins) sont provisoires, à confirmer à la fin de la
  phase qui remplit chaque sous-chemin.

## D-011 : positions sur un tracé par id d'ancre (2026-12-13, validée)

- Choix : `IPathLocation = { anchorId, t }` (segment sortant de l'ancre). Chaque ancre a un id
  stable, unique dans son contour. Les opérations qui changent la topologie renvoient
  `remapLocation` pour reporter points nommés, plages et cotes.
- Alternatives écartées : index de segment + t (renumérotation à chaque insertion) ; abscisse
  curviligne (tout glisse à la moindre modification de forme).

## D-012 : cubiques seules, avec origine d'arc (2026-12-13, validée)

- Choix : les tracés ne contiennent que des Bézier cubiques. Les fonctions qui créent un arc ou
  un cercle posent sur chaque segment concerné une métadonnée `IArcOrigin` (centre, rayon,
  angles) ; l'export DXF s'en sert pour sortir de vrais ARC / CIRCLE, sans détection
  heuristique. Toute modification d'une ancre ou d'une poignée de ces segments supprime la
  métadonnée : le segment redevient une cubique ordinaire (SPLINE ou polyligne à l'export).
- Test par propriétés exigé : quand la métadonnée est présente, elle correspond à la géométrie
  à la tolérance près.
- Alternative écartée : arcs natifs (deux types de segment dans tous les algorithmes).

## D-013 : phase 1 en une seule PR (2026-12-13, validée)

- Une PR, découpée en commits par catégorie (limite de lint-staged sous Windows).

## D-014 : relecture de l'API dans un fichier du dépôt (2026-12-13, validée)

- La proposition d'API de chaque phase est écrite dans `docs/api/phase-<n>.md`, relue dans la
  PR, puis conservée comme trace de conception.

## D-015 : catégorie `create` séparée de `path` (2026-12-13, validée le 2026-12-14)

- Choix : les fabriques (`createAnchor`, `createPath`, `createContour`, `createPolylinePath`,
  `createRectanglePath`, `createArcPath`, `createCirclePath` et leurs options) forment la
  catégorie `src/create/`. `path` garde le modèle, les positions et l'échantillonnage.
- Raison : `path` aurait compté plus de trente exports ; il en garde 19, et `measure` 18. Les
  deux dépassent la quinzaine du `CLAUDE.md` ; ils restent tels quels (relecture de la PR de
  la phase 1).

## D-016 : benchmarks sur le code construit (2026-12-13, validée le 2026-12-14)

- Choix : les `*.bench.ts` importent le package par son nom, donc `dist/` (`pnpm bench`
  construit d'abord avec tsup). `paths` de `tsconfig.json` ramène ce nom aux sources pour le
  typage et le lint, sans build préalable. Chaque benchmark vérifie son budget.
- Raison : sur les sources, le module runner de Vitest 5 passe chaque appel entre modules par
  un accesseur ; les temps mesurés étaient 2 à 5 fois ceux du code réellement publié.
- Alternatives écartées : désactiver `experimental.viteModuleRunner` (Node natif ne résout pas
  les imports sans extension des sources) ; copier chaque fonction dans une variable locale
  (ne supprime que l'accesseur de l'appel de tête, pas ceux des appels internes).

## D-017 : pièces directement dans le document (2026-12-14, validée)

- Choix : `IShapeDocument.parts` ; l'assemblage est le placement relatif des pièces, résolu
  par `resolvePlacements`, sans objet `IAssembly`.
- Alternative écartée : objet assemblage distinct (une seule instance par document,
  indirection sans gain).

## D-018 : placement libre ou ancré, sans cycle (2026-12-14, validée)

- Choix : `IPlacement` = libre (position, rotation, miroir) ou ancré (point nommé de la pièce
  sur un point nommé d'une autre pièce, rotation relative, miroir). Les cycles sont refusés par
  les commandes, `createDocument` et le schéma : un document est toujours résoluble.

## D-019 : commandes fines, `SET_CONTOUR` et `BATCH` (2026-12-14, validée)

- Choix : union fermée de commandes sérialisables et déterministes (ids fournis dans la charge
  utile) ; inverse calculé à l'application : valeur précédente, ou instantané `RESTORE_PART`
  quand l'opération n'est pas réversible. `SET_CONTOUR` enregistre toute opération d'`edit`.
- Alternative écartée : tout passer par `SET_CONTOUR` (journaux lourds, intention perdue).

## D-020 : version de schéma figée à 1 jusqu'à la publication (2026-12-14, validée)

- Aucun document n'est diffusé avant la phase 8 : les champs ajoutés d'ici là ne créent pas de
  migration. Le mécanisme de migration est testé avec des migrations fictives.
- Les cotes de l'export SVG sont reportées à la phase 3, avec le modèle de cote.
- Import SVG : les sous-tracés ouverts sont ignorés avec un avertissement.

## D-021 : lecteur XML maison pour l'import SVG (2026-12-14, validée)

- Choix : catégorie privée `src/xml/`, lecteur minimal sans DTD ni entité externe, limité en
  taille et en nombre d'éléments ; aucune dépendance, utilisable sous Node et en Web Worker.
- Alternative écartée : `fast-xml-parser` ou `saxes` en dépendance directe.

## D-022 : budgets de taille par usage (2026-12-14, validée)

- Constat : avec l'import / export SVG, le point d'entrée principal entier pèse 26,8 kB
  (minifié + gzip), au-delà des 25 kB de la spécification ; DXF, gabarit et matériaux doivent
  encore y entrer.
- Choix : le budget de 25 kB s'applique au **cœur sans les formats de fichier** (géométrie,
  document, commandes, historique), mesuré par `size-limit` sur ses seuls exports. Chaque
  format a son propre budget (SVG : 18 kB pour l'import et l'export, géométrie utilisée
  comprise) ; le point d'entrée entier garde une limite large (35 kB). `sideEffects: false` :
  une application ne paie que ce qu'elle importe.
- Mise en œuvre : `.size-limit.mjs` (calculé, remplace `.size-limit.json`) liste les exports
  de chaque format ; tout nouveau format y ajoute sa liste et son budget.
- Alternatives écartées : relever le budget du point d'entrée entier à chaque phase ; sortir
  les formats dans un sous-chemin `/io` (changement d'API).

## D-023 : store externe pour l'éditeur (2026-12-14, validée)

- Choix : `createShapeEditorStore` (document, historique, sélection, outil, vue, aimantation)
  lu par `useSyncExternalStore` avec sélecteurs ; pendant un glisser, seuls les composants
  abonnés à ce qui change se rendent (budget de 60 images/s). Utilisable hors de React.
- Alternative écartée : état React (`useReducer`) dans le fournisseur, qui rend tout l'arbre
  à chaque mouvement du pointeur.

## D-024 : cotes et calques de référence dans le document (2026-12-14, validée)

- Choix : champs `dimensions` et `references` de `IShapeDocument`, modifiés par commandes
  (annulables), validés par `/schema`, cotes exportables en SVG. Ajout sans migration
  (D-020) ; défaut `[]` pour relire les documents de la phase 2.

## D-025 : contrôleurs d'interaction purs (2026-12-14, validée)

- Choix : chaque outil est une machine à états qui reçoit des événements pointeur en
  coordonnées du document et produit des commandes ; testée sans canevas. `ShapeCanvas` est
  une fine couche de rendu, testée en unitaire (canevas simulé) et de bout en bout.

## D-026 : repère écran dans `/react` (2026-12-14, validée)

- Choix : `IViewport` (zoom en pixels par mm, décalage écran) et ses conversions vivent dans
  `/react` ; le cœur reste en millimètres, y vers le haut.

## D-027 : cotes pilotantes sans solveur (2026-12-14, validée)

- Choix : une cote pilotante applique une règle simple (mise à l'échelle ou déplacement d'une
  extrémité) et produit une commande ordinaire (`dimensionCommand`).

## D-028 : dépendances et périmètre de la phase 3 (2026-12-14, validée)

- Dépendances ajoutées à la liste de D-006 : `vitest-canvas-mock` (devDependency d'adr-shape,
  contexte 2D sous jsdom pour tester `ShapeCanvas`) et `@playwright/test` (devDependency
  d'`apps/docs`, e2e de l'éditeur, navigateurs installés en CI).
- `react-konva` 19 exige React ≥ 19.3 : `/react-konva` et `/mui` demandent React 19 ;
  `/react` reste compatible React ≥ 18.
- Périmètre : verrou de pièce (`IPart.locked`) dans la phase 3 ; verrou d'ancre et axe de
  symétrie actif en phase 4 ; vue en coupe en phase 5 ; matériaux en 2D en phase 6.
- Une seule PR pour toute la phase 3 (comme les phases 1 et 2).

## D-029 : budgets de taille relevés en phase 3 (2026-12-14, validée)

- Constat : sélection, aimantation, cotes et calques portent le cœur à 24,7 kB (budget 25 kB)
  et les cotes dans `exportSvg` portent le format SVG à 21,1 kB (budget 18 kB).
- Choix : cœur sans les formats 25 → 30 kB, format SVG 18 → 23 kB, point d'entrée principal
  entier 35 → 40 kB. API inchangée (les cotes restent une option d'`exportSvg`).

## D-030 : les sous-chemins importent le cœur par le nom du package (2026-12-14, appliquée, à relire)

- Constat : `/react` (configuration tsup à part, pour la bannière `"use client"`) embarquait sa
  propre copie du cœur, comme `/schema` en CJS (pas de morceaux partagés). Une application qui
  importe deux points d'entrée chargeait deux cœurs : poids payé deux fois et deux classes
  `ShapeError` (`instanceof` faux sur une erreur levée par un hook).
- Choix : un plugin esbuild de `tsup.config.ts` remplace, dans les sous-chemins, tout import
  d'une catégorie du point d'entrée principal par `@etiennea20/adr-shape` (auto-référence du
  package, résolue par `exports`) ; les catégories privées restent embarquées. Les types
  (`.d.ts`) restent recopiés, structurellement identiques.
- Même règle entre sous-chemins : `/react-konva` importe `@etiennea20/adr-shape/react`, si bien
  qu'un `ShapeCanvas` lit le contexte de `ShapeEditorProvider` au lieu d'une copie qui ne le
  verrait jamais. Le plugin résout `../../<catégorie>` vers le spécificateur du point d'entrée
  qui la porte (liste des catégories du principal recopiée dans `tsup.config.ts`, faute de
  types Node pour la lire).
- Garde-fou : `scripts/check-dist.mjs` lit les catégories de `src/index.ts` et les noms des
  sous-chemins, puis échoue si le code d'un point d'entrée embarque (commentaire
  `// src/<catégorie>/`) une catégorie servie par un autre point d'entrée.
- Budgets : chaque sous-chemin mesure son propre code (`size-limit` ignore le package) ;
  `/react` pèse 8,8 kB pour un budget de 15 kB, `/react-konva` 6,6 kB (budget 25 kB), `/schema`
  2,4 kB.
- Alternative écartée : une seule configuration tsup à morceaux partagés (bannière
  `"use client"` alors sur tout le build, et doublon en CJS).

## D-031 : panneaux indépendants (2026-12-14, validée)

- Chaque panneau de `/mui` lit le store par les hooks de `/react` et fonctionne seul sous un
  `ShapeEditorProvider` ; `ShapeEditor` n'est qu'une mise en page qui les assemble (prop
  `panels`, `null` pour aucun ; `toolbarActions` pour la barre d'outils).
- Pas de `slots` ni d'onglets : sous `md`, les panneaux passent sous le canevas.

## D-032 : thème du canevas dérivé du thème MUI (2026-12-14, validée, révisée à l'implémentation)

- Konva dessine dans un canevas et ne lit pas les variables CSS : il lui faut des couleurs
  résolues.
- Proposition initiale : lire les variables CSS calculées sur le conteneur. Retenu : la palette
  du mode actif dans `theme.colorSchemes[mode]` (mode = `data-theme` de `<html>`, lu par
  `useColorMode` d'adr-react), à défaut `theme.palette`. Aucun accès au DOM ni observation de
  styles ; `canvasThemeFromPalette` reste une fonction pure et testable.

## D-033 : pas de react-hook-form dans l'éditeur (2026-12-14, validée)

- Les champs numériques des panneaux sont contrôlés par le store (valeur affichée = document)
  et valident à la sortie du champ ou sur Entrée, en une commande. Un formulaire RHF n'y
  apporterait qu'une copie de l'état.

## D-034 : moteur du configurateur pur (2026-12-14, validée)

- `src/configurator/` (cœur, pur) : étapes déclaratives, statut calculé à partir du document
  (empreinte FNV-1a), navigation, brouillon sérialisé. `useConfigurator` (`/react`) n'ajoute
  que l'état React et l'écriture du brouillon ; `ConfiguratorStepper` (`/mui`) n'est qu'un
  rendu.
- `partIds` ne sert qu'à l'empreinte : aucun verrou des pièces hors de l'étape (l'application
  utilise `SET_PART_LOCKED` si elle le veut).

## D-035 : brouillon par adaptateur (2026-12-14, validée)

- L'application fournit `IDraftStorage` (texte en lecture / écriture, asynchrone) ; `/react`
  fournit l'adaptateur `localStorage`. Le document du brouillon est relu par un analyseur
  injecté (`parseShapeDocument` de `/schema` en pratique), pour que le cœur ne dépende pas de
  zod.
- La restauration dépend de l'identité du stockage : le créer une fois (constante de module ou
  état React).

## D-036 : locale de l'interface (2026-12-14, validée)

- `IShapeUiLocale` contient la locale de l'éditeur (`IEditorLocale`) et les textes des
  panneaux ; `SHAPE_UI_LOCALE_FR` (par défaut) et `SHAPE_UI_LOCALE_EN`. Surcharge partielle à
  toute profondeur par `mergeShapeUiLocale` ; `ShapeUiLocaleProvider` sert les panneaux
  utilisés hors de `ShapeEditor`.

## D-037 : verrou d'ancre et symétrie au niveau de l'éditeur ; `/mui` en catégories (2026-12-14, appliquée, à relire)

- Verrou d'ancre : comme le verrou de pièce (phase 3), il relève de l'éditeur. Pas de code
  `ANCHOR_LOCKED` : `applyCommand` ne le vérifie pas ; gestes, déplacement / suppression de la
  sélection et cotes pilotantes le respectent (`NOT_DRIVABLE`).
- Symétrie : catégorie pure `src/symmetry/` (`mirrorPartner`, `symmetricCommand`) ; le store
  symétrise la commande dans `execute` quand un axe est actif, en une entrée d'historique. Une
  insertion d'ancre n'est pas reflétée.
- `/mui` est découpé en catégories `mui-theme`, `mui-editor`, `mui-panels`,
  `mui-configurator` (publiques, réexportées par `src/mui/`) et `mui-icons`, `mui-shared`,
  `mui-test-utils` (privées), pour éviter les cycles d'import et garder chaque catégorie sous
  une quinzaine d'éléments. Budget de taille de `/mui` : 15 kB (10,4 kB mesurés).

## D-038 : volume dans le document (2026-12-15, validée)

- `IPart.volume` (optionnel) : données pures dans la catégorie du cœur `src/volume/` (types,
  constructeurs `createExtrusion` / `createLoft`), validation `validatePartVolume` dans
  `document` (elle lit le contour et les plages de bord), commande `SET_PART_VOLUME`, schéma
  zod sans migration (D-020). Le calcul (champ de hauteurs,
  maillage) reste dans `/mesh`. Nouveau code d'erreur `INVALID_VOLUME`.

## D-039 : épaisseur symétrique et profils par face (2026-12-15, validée)

- La pièce s'étend de `-e/2` à `+e/2` autour de son plan, décalé par `offset`. Un traitement
  de bord retire de la matière sur une face ou les deux selon la distance aux plages de bord ;
  plusieurs traitements : le plus profond l'emporte. Si les deux faces retirent plus que
  l'épaisseur moins `minThickness`, leurs profondeurs sont réduites dans la même proportion.

## D-040 : maillage par rangées de profil et réseau intérieur (2026-12-15, validée, révisée à l'implémentation)

- Proposé : `earcut`, bascules de Lawson, raffinement par bisection de l'arête la plus longue
  (Rivara). Trop lent pour le budget (D-047) et peu régulier près des bords.
- Retenu : triangulation contrainte du contour aplati, puis insertion de Lawson de **rangées
  de profil** (décalages des plages traitées aux distances des ruptures de pente, assez
  serrées pour suivre la courbe du profil à la tolérance près) et d'un **réseau triangulaire
  intérieur** régulier ; les ruptures de pente deviennent des arêtes (isolignes insérées). Une
  arête est encore coupée si elle dépasse `maxEdgeLength`, ou `profileEdgeLength` quand son
  milieu s'écarte de la face de plus de la tolérance. À un coin saillant d'un bord traité, la
  bissectrice (pli de la surface : la profondeur y suit la plus petite des deux distances)
  devient une chaîne d'arêtes contraintes, récupérée par insertion de milieux (Delaunay
  conforme : Ruppert, Shewchuk) dès que l'écart qu'elle éviterait dépasse la tolérance.
  Normales lissées par angle d'arête vive (`creaseAngle`).

## D-041 : loft ajusté au contour, sans booléen (2026-12-15, validée)

- Sections rééchantillonnées, interpolées le long d'un axe (linéaire ou Hermite à tangentes
  de Catmull-Rom) ; à chaque station, la section est mise à la largeur du contour de la pièce
  perpendiculairement à l'axe. Pas d'intersection de solides (hors périmètre v1).

## D-042 : repères et unités du maillage (2026-12-15, validée)

- Maillage en mm dans le repère local de la pièce (z = épaisseur), placement 2D porté à part
  (matrice). STL en mm ; GLB en mètres par l'échelle 0,001 du nœud racine (positions et UV en
  mm dans les tampons) ; `ShapeViewer` met la scène à l'échelle du mètre.

## D-043 : Web Worker par port abstrait (2026-12-15, validée)

- `/mesh` fournit `exposeMeshWorker(port)` (worker) et `createMeshWorkerClient(port)` (page)
  sur l'interface structurelle `IMeshWorkerPort` ; l'application crée le `Worker`. Sans
  worker, le calcul se fait sur le fil principal.

## D-044 : matériaux d'aperçu en phase 5 (2026-12-15, validée)

- `/three` colore les groupes du maillage avec des matériaux neutres substituables
  (`materialFor`) ; `IMaterial` et `createMaterial` arrivent en phase 6 sans casser cette API.

## D-045 : éclairage de studio sans réseau (2026-12-15, validée)

- Environnement procédural (`Lightformer` de drei), aucun HDRI téléchargé par défaut ; un HDRI
  se fournit par URL (`environment.files`).

## D-046 : `/mesh` en catégories (2026-12-15, validée)

- Comme `/mui` : `src/mesh/` (point d'entrée seul), `mesh-data`, `mesh-build`, `mesh-export`,
  `mesh-worker` (publiques) et `mesh-field`, `mesh-triangulate` (privées) ; toutes pures, dans
  `PURE` et `STRICT_COVERAGE`. Les sous-chemins d'une même famille s'importent par chemin
  relatif, les autres par le nom du package (D-030, `FAMILIES` de `tsup.config.ts`).

## D-047 : réglages par défaut du maillage et budget (2026-12-15, validée)

- Le budget proposé (`meshPart` d'une pièce de 200 ancres à deux traitements < 50 ms) n'est
  pas tenu avec une tolérance de 0,05 mm et des arêtes de profil de 0,5 mm (plusieurs
  centaines de millisecondes, dominées par le nombre de triangles). Optimisations faites
  (réseau intérieur, rangées de profil, lecture spécialisée `numberAt`), sans atteindre 50 ms.
- Retenu : défauts `tolerance` 0,1 mm et `profileEdgeLength` 1 mm (aperçu fidèle, export de
  fabrication plus fin par options), budget < 250 ms ; mesuré 135 ms (Node 24, décembre 2026,
  `mesh-part.bench.ts` sur le code construit).

## D-048 : matériaux embarqués dans le document (2026-12-16, validée)

- `IShapeDocument.materials` contient les copies des matériaux utilisés : le document reste
  autonome et sérialisable, le catalogue ne sert qu'à choisir. La pièce y fait référence
  (`IPart.appearance`) : un matériau par défaut, des remplacements par zone, des motifs.
- Sans migration de schéma (D-020) : `materials` vaut `[]` par défaut.

## D-049 : KTX2 reporté après la v1 (2026-12-16, validée)

- KTX2 exige un encodeur (nouvelle dépendance) et un transcodeur WebAssembly côté three.js ;
  WebP suffit pour quelques textures 1K / 2K. Ajout possible sans rupture (format de plus pour
  `/texture-node`, chargeur optionnel dans `/three`).

## D-050 : DXF dans la v1 (2026-12-16, validée)

- Répond à la question ouverte n° 1 de la spécification : import et export DXF dès la v1,
  export R12 par défaut (ARC / CIRCLE grâce à D-012), R2000 en option (SPLINE).

## D-051 : formats dans le point d'entrée principal (2026-12-16, validée)

- DXF et gabarit imprimable restent dans `src/index.ts`, avec chacun leur budget de taille ;
  la limite du point d'entrée entier est relevée. Une application ne paie que ce qu'elle
  importe (`sideEffects: false`, logique de D-022), plutôt que des sous-chemins `/dxf` et
  `/print`.

## D-052 : textures CC0 pour les démos (2026-12-16, validée)

- Quelques textures CC0 (Poly Haven ou ambientCG), en WebP 1K (≈ 100 kB chacune), dans
  `apps/docs/static/textures/` avec leur licence (question ouverte n° 2 de la spécification,
  pour les textures ; l'éclairage reste procédural, D-045).

## D-053 : validation des fichiers DXF (2026-12-16, validée)

- Ouverture dans LibreCAD par l'utilisateur, vérification consignée dans la doc.
- Contrôle automatique complémentaire par `ezdxf` (Python), hors du dépôt, sur le poste de
  développement.

## D-054 : gabarit imprimable en SVG et HTML (2026-12-16, validée)

- Un SVG par page (dimensions en mm) et une page HTML (`@page`) ; le PDF s'obtient par
  l'impression du navigateur à 100 %, sans dépendance PDF.
- e2e : `page.pdf()` de Playwright vérifie le nombre et le format des pages ; l'impression
  réelle conforme au carré de calibration est vérifiée à la main.

## D-055 : une seule PR pour la phase 6 (2026-12-16, validée)

- Branche `feat/adr-shape-phase-6`, ouverte après la fusion de la phase 5 (#62).

## D-056 : zones de surface au cœur (2026-12-16, validée)

- `ESurfaceZone` (dessus, dessous, flanc, profil, extrémité, motif) est une énumération du
  cœur : une pièce y associe ses matériaux sans dépendre de `/mesh`. `EMeshGroupKind` de
  `/mesh` en devient un alias (même objet, mêmes valeurs).

## D-057 : motifs de surface, zones du maillage à relief visuel (2026-12-16, validée)

- La bande d'un motif (largeur depuis le bord, sur des plages) est bordée par une isoligne de
  distance, insérée comme les rangées de profil ; ses triangles forment le groupe `PATTERN`,
  aux UV (abscisse le long du bord, distance au bord) en mm.
- Relief rendu par carte de normales, sans déplacement de la géométrie ; extrusions seulement
  en v1 (un motif sur un loft est signalé par `validateDocument`).

## D-058 : apparence résolue partagée par la 2D et la 3D (2026-12-16, validée)

- `resolveMaterial` (pur) applique la teinte (multiplication en espace linéaire) et traduit la
  finition en rugosité et vernis ; `/three` et `ShapeCanvas` s'en servent tous les deux.

## D-059 : export PNG 2D et formats d'export asynchrones (2026-12-16, validée)

- PNG par rastérisation de `exportSvg` dans le navigateur (`/mui`), indépendant de la vue du
  canevas ; `IExportFormat.write` peut renvoyer une promesse ; STL et GLB chargent `/mesh` à la
  demande (`import()`).

## D-060 : tampon de pixels RGBA 8 bits (2026-12-16, validée)

- `IPixelBuffer` (`Uint8ClampedArray`, largeur, hauteur), format d'`ImageData` et de la sortie
  `raw` de `sharp` ; les algorithmes de `/texture` ne modifient jamais leur entrée.
- Noms retenus : `IPart.appearance`, `createMaterial` (cœur), `toThreeMaterial` (`/three`) ;
  teinte et finition portées par le matériau, « Dupliquer pour cette pièce » dans
  `MaterialPanel` ; budgets : cœur 32 kB, point d'entrée entier 55 kB, `/mui` 20 kB.

## D-061 : démos de référence en blocs live (2026-12-17, validée)

- Les trois démos (couteau, corps de guitare, plaque découpée) sont des blocs
  ` ```jsx live noInline ` de `docs/shape/demos/` : l'utilisateur de la doc les modifie et voit
  le résultat. Alternative écartée : modules TSX typés dont le code est recopié par
  `sync:snippets` (vérifiés par `tsc`, mais figés).

## D-062 : démos limitées à l'API publique (2026-12-17, validée)

- La portée des blocs live ne contient que les exports publics : une démo n'a accès à rien
  d'autre. Un manque générique se corrige dans le package (consigné dans la proposition de la
  phase 7) ; un besoin métier reste dans le bloc, comme dans une application.

## D-063 : ruptures directes jusqu'à la publication (2026-12-17, validée)

- Le package n'est publié qu'à la fin de la phase 8 : d'ici là, renommages et retraits se font
  directement, sans `@deprecated` ni alias de transition (changeset vide). La règle de
  dépréciation de la spécification (§ 11) vaut à partir de la première publication.

## D-064 : conventions de noms de l'API (2026-12-17, validée)

- Tout objet d'options est une interface exportée et nommée ; options propres à une fonction :
  `I<Fonction>Options` ; options d'une famille (format, algorithme) : nommées par la famille ;
  hooks : `IUse<Hook>Options` et `IUse<Hook>Result` ; panneaux MUI suffixés `Panel`,
  `Inspector`, `List`, `Menu` ou `Editor`. Écrites dans le `CLAUDE.md` du package.
- Appliquées par la revue de la phase 7 (renommages et retrait de l'alias `EMeshGroupKind`,
  `docs/api/phase-7.md`, § 3).

## D-065 : textures des démos de référence (2026-12-17, validée)

- Trois textures CC0 de plus (Poly Haven ou ambientCG) : un acier brossé pour la lame et deux
  bois de manche, préparées comme en phase 6 (WebP 1K, carte de normales, vignette).

## D-066 : prise en main vérifiée (2026-12-17, validée)

- La prise en main est un bloc live vérifié par un test e2e ; le guide Next.js n'est pas
  exécuté (pas d'application Next.js dans le dépôt) et s'appuie sur l'API testée du package.

## D-067 : éléments génériques remontés dans adr-react et adr-misc (2026-12-17, validée)

- Phase 7.5, une seule PR pour les trois packages. adr-misc : catégorie `keyboard`
  (`parseShortcut`, `matchShortcut`, `findShortcut`, `formatShortcut`). adr-react :
  `NumberField`, `TextCommitField`, `SliderField` (catégorie `input` de `/mui`, sans préfixe
  RHF : ils ne sont pas liés à un formulaire), `TooltipIconButton` (`actions`), `TitledSection`
  (`content-display`), `downloadBlob` (`ui`) et `useKeyboardShortcuts` (nouveau sous-chemin
  `/keyboard`).
- adr-shape remplace ses copies privées (`mui-shared`, `fillText` par `interpolate`,
  `match-shortcut`, téléchargement du menu d'export) ; son API publique ne change pas.
- Écartés : icônes publiques, stepper générique, brouillon commun, annonces `aria-live`,
  lecteur XML (`docs/api/phase-7-5.md`).

## D-068 : adr-misc, peerDependency optionnelle d'adr-shape (2026-12-17, validée)

- `@etiennea20/adr-misc` (≥ 0.8, < 1) devient peerDependency optionnelle de `/react` et de
  `/mui` ; `@etiennea20/adr-react` passe à ≥ 0.7. Le cœur, `/schema`, `/mesh` et
  `/texture` restent sans dépendance (earcut excepté) : utilisables dans un worker et sous Node.
- `/react-konva` importe `/react` (D-030) : il demande donc lui aussi adr-misc. Le guide
  « Prise en main » l'indique dans sa table d'installation.

## D-069 : données externes bornées (2026-12-19, à valider dans la PR de la phase 8)

- Contexte : la revue de sécurité a trouvé des fichiers de quelques octets qui bloquaient le
  processus (cercle de 10¹⁵ mm de rayon) ou levaient une `RangeError` non documentée.
- Choix : constante publique `MAX_COORDINATE` (1 km). Les imports ignorent et signalent ce qui en
  sort (code `OUT_OF_RANGE`, comme les autres pertes), les schémas le refusent. `maxElements`
  compte aussi les tracés fermés ; métadonnées à 100 niveaux au plus, commandes à 150 ; 100
  intersections signalées au plus par paire de tracés.
- Le cœur n'est pas borné pour un document construit par l'application : seules les entrées
  externes le sont.
- Les adresses d'images d'un document ne sont pas filtrées : seule l'application connaît les
  origines légitimes (guide « Fichiers non fiables »).
- Budgets de taille relevés : SVG 25 kB (24), DXF 24 kB (22).
- Écartés : une erreur au premier élément hors limites (un seul point aberrant ferait perdre tout
  le fichier) ; une option pour changer la borne (aucun besoin connu).

## D-070 : première publication en 0.1.0 (2026-12-19, à valider dans la PR de la phase 8)

- D-008 prend fin : adr-shape quitte `ignore`, changeset `minor`, première version `0.1.0` (celle
  des tags `@since`).
- En `0.x`, une rupture est un `minor`, précédée d'une dépréciation quand c'est possible (fin de
  D-063) ; la `1.0.0` attend un usage réel.
- npm n'accepte le trusted publishing que sur un package existant : une `0.0.0` est publiée à la
  main depuis `main` pour réserver le nom, puis la CI publie la `0.1.0` avec provenance (README
  racine).

## D-071 : outils de dessin et de mesure dans l'éditeur (2026-12-20, à valider dans la PR)

- Contexte : l'audit visuel de la 0.1.0 a relevé qu'on ne pouvait qu'éditer un document donné.
- Choix : outils `RECTANGLE`, `CIRCLE`, `POLYGON` (nombre de côtés dans `state.drawing`),
  `PEN` et `MEASURE` dans `EEditorTool`, raccourcis `R`, `O`, `G`, `P`, `L`. Une forme dessinée
  devient une pièce sélectionnée ; la mesure ne touche pas au document. `PartList` ajoute une
  pièce simple au clavier. Fonctions du cœur : `createRegularPolygonPath`.
- Écartés : un outil d'ellipse (un cercle mis à l'échelle suffit) ; une mesure persistante
  (c'est le rôle des cotes).

## D-072 : opérations booléennes exactes, congés et chanfreins (2026-12-20, à valider)

- Nouvelle catégorie publique `src/boolean/` (`combineContours`, `EBooleanOperation`) sans
  dépendance : les tracés sont coupés exactement à leurs points communs (de Casteljau) et
  rechaînés, les arcs gardent leur origine. Commandes `FILLET_CORNER` et `CHAMFER_CORNER`
  (`filletCorner`, `chamferCorner`), qui font suivre repères et cotes.
- Écartés : une bibliothèque de polygones (Clipper) : conversion des courbes en segments,
  perte des arcs à l'export DXF, et une dépendance de plus.

## D-073 : commandes d'arrangement de la sélection (2026-12-20, à valider)

- `transformSelectionCommand`, `alignSelectionCommand` (`EAlignment`),
  `distributeSelectionCommand` (`EDistribution`), `combineSelectionCommand`,
  `repeatHoleCommand` (`EHoleRepeatKind`, `HoleRepeat`), `copySelection` / `pasteCommand`.
  Une pièce ancrée ou verrouillée ne bouge pas ; une rotation change le placement, une échelle
  le contour. `ArrangePanel` les propose dans `/mui`.
- Presse-papiers : dans l'état de l'éditeur (`state.clipboard`), sérialisable ; le passage par
  le presse-papiers du système reste à l'application.

## D-074 : canevas actifs après un clic (2026-12-20, validée)

- Molette et doigts n'agissent sur un canevas 2D ou 3D qu'après un clic ou un appui : la page
  défile normalement au-dessus, une indication l'explique. Prop `activation` (`"click"` par
  défaut, `"always"`). Choix de l'utilisateur (alternatives : toujours actif, Ctrl + molette).

## D-075 : repères des règles dans la session (2026-12-20, validée)

- Les repères tirés des règles vivent dans l'état de l'éditeur (`state.rulerGuides`), pas dans
  le document : aucun changement de schéma. Choix de l'utilisateur.

## D-076 : aide, barre de la visionneuse et réglages 3D (2026-12-20, à valider)

- `ShortcutHelp` (bouton et touche `?`, `state.helpOpen`) et `ViewerToolbar` (sans three :
  chaque bouton n'apparaît que si son action est donnée) dans `/mui`. `ShapeViewer` gagne
  `projection` (`EViewProjection`), `edges`, `activation`, `ref.recenter()` et
  `ref.toggleFullscreen()`. Vues et projections dans la catégorie `src/view-options/`, que
  `/mui` peut importer sans charger three.
- adr-react : `NumberField` gagne `step` (flèches, rôle `spinbutton`), utilisé par tous les
  champs numériques des panneaux. La dépendance reste `>= 0.7` : sans `step`, les champs
  restent des zones de texte.

## D-077 : budgets de taille relevés (2026-12-20, à valider dans la PR)

- Mesures après les ajouts de l'audit (minifié + gzip) : cœur sans formats 36,7 kB (budget 32),
  point d'entrée entier 57,1 kB (55), `/mui` 25,4 kB (20), SVG 25,7 kB (25), DXF 24,3 kB (24).
- Le cœur paie les opérations booléennes exactes, les congés et les commandes d'arrangement ;
  `/mui` paie `ArrangePanel`, `ShortcutHelp`, `ViewerToolbar` et les champs de coin et de
  trous. SVG et DXF grossissent par le code commun des contours.
- Nouveaux budgets : cœur 38 kB, entier 60 kB, `/mui` 27 kB, SVG 26 kB, DXF 25 kB. L'application
  ne paie toujours que ce qu'elle importe (`sideEffects: false`).

## D-078 : interface 3D épurée (2026-12-21, validée)

- Choix de l'utilisateur sur maquettes : un **cube de vue** sur grand écran, des **vignettes** de la
  pièce au doigt ou sous 600 px, et une barre de trois boutons nommés (Recadrer, Affichage, Plein
  écran). `ViewerControls` et `useViewerControls` (`/mui`) réunissent le tout ; `ViewCube` et
  `ViewerToolbar` restent utilisables seuls.
- `/mui` n'importe toujours pas three : la visionneuse est décrite par un type structurel
  (`IViewerActions`), et le cube est dessiné en CSS. L'orientation passe par une source externe
  (`IOrientationSource`) : la rotation ne rend que le cube, pas l'application.
- `EViewPreset` gagne `BACK`, `LEFT` et `BOTTOM`. Un changement de vue est animé (350 ms), sauf si
  le système demande moins de mouvement. `capture({ view })` prend l'image d'une autre vue.
- Le plein écran de `ViewerControls` porte sur son cadre : les commandes y restent visibles.

## D-079 : `ShapeEditor` en un seul cadre (2026-12-21, validée)

- La nouvelle disposition **remplace** l'ancienne : bandeau, outils nommés groupés en menus, réglages
  en deux onglets (« Pièce » suit la sélection, « Document »), panneaux repliables. Pas d'option pour
  l'ancienne : le package est en `0.x` et l'utilisateur n'en dépend pas encore.
- `preview` reçoit l'aperçu 3D au lieu d'un `ShapeViewer` intégré : `/mui` ne dépend pas de three.
- L'éditeur suit **sa** largeur (requêtes de conteneur), pas celle de l'écran : il s'insère dans une
  colonne étroite sans réglage.

## D-080 : `sx` partout dans `/mui` (2026-12-21, validée)

- Chaque composant public de `/mui` accepte `sx` ; `ShapeEditor` ajoute `slotProps` pour ses zones.
  `ShapeViewer`, sans MUI, reçoit `className` et `style`.
- Budget de `/mui` relevé de 27 à 32 kB (30,9 kB mesurés) : commandes 3D et nouvelle disposition.
