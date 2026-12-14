# Proposition d'API : phase 3 (éditeur 2D headless)

Statut : **validée** (points du § 10 tranchés le 2026-12-14 : recommandations retenues, une
seule PR pour la phase ; voir D-023 à D-028). Les TSDoc ci-dessous sont résumés ; le code
aura le TSDoc complet exigé par le `CLAUDE.md` racine.

La phase livre un éditeur 2D utilisable sans MUI : la logique pure (aimantation, sélection,
cotes, calques de référence) entre dans le cœur ; l'état de l'éditeur, les outils et le
clavier dans `/react` ; le rendu Konva dans `/react-konva`. Les conventions des phases 1 et 2
restent : millimètres, radians, objets en lecture seule, document immuable modifié par
commandes, `ShapeError` pour les paramètres invalides.

## 0. Décisions proposées

| Réf.  | Décision                                                                                                                                                                                                                      |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-023 | État de l'éditeur dans un **store externe** (`createShapeEditorStore`) lu par `useSyncExternalStore` avec sélecteurs : pendant un glisser, seuls les composants abonnés à ce qui change se rendent (budget de 60 images/s).   |
| D-024 | **Cotes et calques de référence dans le document** (`dimensions`, `references`) : enregistrés, annulables (commandes), validés par `/schema`, cotes exportées en SVG. Ajout sans migration (D-020).                           |
| D-025 | Logique d'interaction en **contrôleurs purs** (outils = machines à états sur des événements pointeur en coordonnées du document), testés sans canevas ; `ShapeCanvas` reste une fine couche de rendu, testée de bout en bout. |
| D-026 | Le repère écran (zoom, défilement) vit dans `/react` (`IViewport`) : le cœur reste en millimètres, y vers le haut ; seuls `/react` et `/react-konva` convertissent (règle « Géométrie » du `CLAUDE.md`).                      |
| D-027 | Pas de solveur de contraintes : une cote **pilotante** applique une règle simple (mise à l'échelle ou déplacement d'une extrémité) et produit une commande ordinaire.                                                         |

## 1. Catégories

| Dossier            | Sous-chemin    | Contenu                                                                     | Éléments |
| ------------------ | -------------- | --------------------------------------------------------------------------- | -------- |
| `src/snap/`        | principal      | Aimantation : grille, ancres, points nommés, milieux, alignements, angles   | ~8       |
| `src/selection/`   | principal      | Sélection, test d'atteinte, sélection rectangle, déplacement et suppression | ~12      |
| `src/dimension/`   | principal      | Cotes : modèle, mesure, géométrie d'affichage, cote pilotante               | ~12      |
| `src/reference/`   | principal      | Calques de référence, calibration par deux points                           | ~5       |
| `src/react/`       | `/react`       | Store, fournisseur, hooks, vue, outils, raccourcis, annonces, locales       | ~30      |
| `src/react-konva/` | `/react-konva` | `ShapeCanvas`, thème du canevas, rendus substituables                       | ~10      |

Ajouts aux catégories existantes : `measure` (`curvatureAt`), `document` (champs
`dimensions` et `references`), `command` (quatre commandes), `io-svg` (cotes à l'export),
`schema` (schémas des cotes et des calques). `selection`, `dimension` et `reference` sont de
nouvelles catégories (le `CLAUDE.md` prévoyait la sélection dans `command` et les cotes dans
`measure`) : elles ont chacune leur modèle et dépassent la place d'un ajout.

Nouveaux codes : `EShapeErrorCode.DIMENSION_NOT_FOUND`, `REFERENCE_NOT_FOUND`,
`NOT_DRIVABLE` (cote non pilotable) ; `EValidationIssueCode.UNKNOWN_DIMENSION_TARGET` (cote
vers une pièce, une ancre ou une plage absente).

## 2. `snap` (cœur)

```ts
export const ESnapKind = {
  ANCHOR: "anchor", // ancre d'une pièce (hors ancres déplacées)
  NAMED_POINT: "named-point",
  MIDPOINT: "midpoint", // milieu d'un segment (paramètre de longueur 1/2)
  ALIGNMENT: "alignment", // même x ou même y qu'un point aimantable
  ANGLE: "angle", // direction multiple de `angleStep` depuis `origin`
  GRID: "grid",
} as const;

export interface ISnapOptions {
  /** Rayon d'aimantation (mm) : l'éditeur le déduit du rayon en pixels et du zoom. */
  readonly radius: number;
  /** Types actifs, par priorité décroissante (défaut : ordre de `ESnapKind`). */
  readonly kinds?: readonly ESnapKind[];
  readonly grid?: IGridSettings; // défaut : grille du document
  readonly angleStep?: number; // radians, défaut π / 12 (15°)
  readonly origin?: IVec2; // point de départ du geste, pour ANGLE
}

/** Points aimantables précalculés (une fois par geste, pas à chaque mouvement). */
export interface ISnapIndex {
  readonly points: readonly ISnapPoint[]; /* … */
}
export interface ISnapPoint {
  readonly kind: ESnapKind;
  readonly position: IVec2; // repère du document
  readonly partId: string;
  readonly anchorId?: string;
  readonly name?: string; // point nommé
}
export function createSnapIndex(
  document: IShapeDocument,
  options?: { readonly exclude?: readonly IAnchorRef[] },
): ISnapIndex;

/** Trait d'aide à afficher (alignement, direction d'angle, point visé). */
export interface ISnapGuide {
  readonly kind: ESnapKind;
  readonly from: IVec2;
  readonly to: IVec2;
}
export interface ISnapResult {
  readonly point: IVec2; // point aimanté, ou `point` d'origine
  readonly snapped: readonly ISnapPoint[]; // cibles retenues (x et y peuvent venir de deux cibles)
  readonly guides: readonly ISnapGuide[];
}
/** Aimante un point : la cible de plus haute priorité dans le rayon l'emporte ; ALIGNMENT,
 * ANGLE et GRID se combinent par axe quand aucune cible ponctuelle n'est atteinte. */
export function snapPoint(point: IVec2, index: ISnapIndex, options: ISnapOptions): ISnapResult;
```

## 3. `selection` (cœur)

```ts
export interface IAnchorRef {
  readonly partId: string;
  readonly anchorId: string;
}

export const ESelectionKind = {
  PART: "part",
  ANCHOR: "anchor",
  HANDLE: "handle",
  SEGMENT: "segment",
} as const;
export type SelectionItem =
  | { readonly kind: typeof ESelectionKind.PART; readonly partId: string }
  | ({ readonly kind: typeof ESelectionKind.ANCHOR } & IAnchorRef)
  | ({ readonly kind: typeof ESelectionKind.HANDLE; readonly side: EHandleSide } & IAnchorRef)
  | ({ readonly kind: typeof ESelectionKind.SEGMENT } & IAnchorRef); // segment qui part de l'ancre
export type Selection = readonly SelectionItem[]; // sans doublon, ordre de sélection

export const EMPTY_SELECTION: Selection;
export function selectionKey(item: SelectionItem): string; // clé stable (Set, Map, React key)
export function toggleSelection(selection: Selection, item: SelectionItem): Selection;
export function isSelected(selection: Selection, item: SelectionItem): boolean;
/** Retire ce qui n'existe plus (après annuler, suppression de pièce…). */
export function pruneSelection(document: IShapeDocument, selection: Selection): Selection;

/** Élément sous un point (poignées, puis ancres, segments, intérieurs de pièce ; pièce du
 * dessus d'abord). `tolerance` en mm (rayon d'atteinte en pixels / zoom). */
export interface IHit {
  readonly item: SelectionItem;
  readonly location?: IPathLocation;
  readonly point: IVec2;
}
export function hitTest(
  document: IShapeDocument,
  point: IVec2,
  options: { readonly tolerance: number; readonly selection?: Selection },
): IHit | undefined;
/** Ancres (ou pièces, si `kind` = PART) entièrement dans un rectangle du document. */
export function selectInRect(
  document: IShapeDocument,
  rect: IBounds,
  kind?: ESelectionKind,
): Selection;

/** Commande qui déplace la sélection de `delta` (mm) : ancres (MOVE_ANCHOR), pièces libres
 * (SET_PLACEMENT) ; une pièce ancrée ne se déplace pas seule. BATCH si plusieurs. */
export function moveSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  delta: IVec2,
): ShapeCommand | undefined;
/** Commande qui supprime la sélection (ancres, puis pièces) ; `undefined` si rien à faire. */
export function deleteSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
): ShapeCommand | undefined;
/** Commande qui duplique les pièces sélectionnées (nouveaux ids, décalage `offset`). */
export function duplicateSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  options?: IIdOptions & { readonly offset?: IVec2 },
): ShapeCommand | undefined;
```

## 4. `dimension` (cœur)

```ts
/** Point d'une pièce : position sur son contour ou point nommé. */
export type PointRef =
  | { readonly partId: string; readonly location: IPathLocation }
  | { readonly partId: string; readonly namedPoint: string };

export const EDimensionKind = {
  DISTANCE: "distance", // entre deux points, éventuellement de deux pièces (repère du document)
  EDGE_LENGTH: "edge-length", // longueur d'une plage de bord nommée
  EXTENT: "extent", // largeur ou hauteur d'une pièce (repère local)
  RADIUS: "radius", // rayon d'arc (origine d'arc) ou rayon de courbure en un point
} as const;
export const EDimensionDrive = {
  NONE: "none", // cote de lecture
  SCALE: "scale", // met la pièce à l'échelle (proportionnelle) autour d'un point fixe
  MOVE: "move", // déplace l'extrémité `to` (ancre, ou pièce libre) le long de la cote
} as const;

interface IDimensionBase {
  readonly id: string;
  readonly label?: string; // texte affiché à la place de la valeur seule (« Longueur : 210 mm »)
  readonly offset: number; // décalage de la ligne de cote (mm, signe = côté)
  readonly drive: EDimensionDrive;
}
export interface IDistanceDimension extends IDimensionBase {
  readonly kind: typeof EDimensionKind.DISTANCE;
  readonly from: PointRef;
  readonly to: PointRef;
  readonly axis?: EAxis; // projection horizontale ou verticale ; absent : distance directe
}
export interface IEdgeLengthDimension extends IDimensionBase { readonly kind: …EDGE_LENGTH; readonly partId: string; readonly edgeRange: string }
export interface IExtentDimension extends IDimensionBase { readonly kind: …EXTENT; readonly partId: string; readonly axis: EAxis }
export interface IRadiusDimension extends IDimensionBase { readonly kind: …RADIUS; readonly at: PointRef }
export type Dimension = IDistanceDimension | IEdgeLengthDimension | IExtentDimension | IRadiusDimension;

/** Valeur actuelle (mm). @throws PART_NOT_FOUND, ANCHOR_NOT_FOUND, NAMED_POINT_NOT_FOUND. */
export function measureDimension(document: IShapeDocument, dimension: Dimension): number;
/** Géométrie à dessiner (repère du document) : lignes d'attache, ligne de cote, flèches,
 * position et angle du texte. Partagée par le canevas et l'export SVG. */
export interface IDimensionGeometry { readonly extensionLines: readonly (readonly [IVec2, IVec2])[]; readonly line: readonly [IVec2, IVec2]; readonly arc?: …; readonly textPosition: IVec2; readonly textAngle: number; readonly value: number }
export function dimensionGeometry(document: IShapeDocument, dimension: Dimension): IDimensionGeometry;
/**
 * Commande qui donne à une cote pilotante la valeur `value` (D-027) :
 * - SCALE : `SET_CONTOUR` de la pièce mise à l'échelle autour de `from` (DISTANCE), du début
 *   de la plage (EDGE_LENGTH) ou du coin de la boîte (EXTENT) ;
 * - MOVE : `MOVE_ANCHOR` de l'ancre de `to` (position à t = 0) ou `SET_PLACEMENT` de sa pièce
 *   si `to` est sur une autre pièce libre.
 * @throws NOT_DRIVABLE (drive NONE, RADIUS, extrémité non déplaçable), INVALID_ARGUMENT
 * (valeur ≤ 0 ou non finie).
 */
export function dimensionCommand(document: IShapeDocument, dimensionId: string, value: number): ShapeCommand;
/** Cote par id. @throws DIMENSION_NOT_FOUND. */
export function findDimension(document: IShapeDocument, dimensionId: string): Dimension;
```

Ajout à `measure` : `curvatureAt(path, location): number` (courbure signée, 1/mm ;
rayon = 1 / |courbure|), pour `RADIUS` hors origine d'arc.

## 5. `reference` (cœur)

```ts
/** Image affichée sous les pièces (photo, croquis scanné). Le cœur ne charge jamais
 * l'image : `source` est une URL ou une data URL fournie par l'application. */
export interface IReferenceImage {
  readonly id: string;
  readonly name: string;
  readonly source: string;
  readonly width: number; // pixels de l'image
  readonly height: number;
  readonly position: IVec2; // coin inférieur gauche dans le document (mm)
  readonly rotation: number; // radians
  readonly scale: number; // mm par pixel
  readonly opacity: number; // 0..1, défaut 0,5
  readonly visible: boolean;
  readonly locked: boolean;
}
export function createReferenceImage(source: string, size: { readonly width: number; readonly height: number }, options?: IIdOptions & Partial<…>): IReferenceImage;
/** Matrice pixels de l'image (y vers le bas) → document. */
export function referenceMatrix(reference: IReferenceImage): IMatrix2D;
/**
 * Calibration : `a` et `b` sont deux points de l'image (pixels) dont la distance réelle est
 * `distance` (mm). Ajuste `scale` en gardant `a` à sa place dans le document.
 * @throws INVALID_ARGUMENT (points confondus, distance ≤ 0).
 */
export function calibrateReference(reference: IReferenceImage, a: IVec2, b: IVec2, distance: number): IReferenceImage;
```

## 6. Document, commandes, SVG, schéma

- `IShapeDocument` reçoit `dimensions: readonly Dimension[]` et
  `references: readonly IReferenceImage[]` (défaut `[]` dans `createDocument` et dans le
  schéma, pour relire les brouillons de la phase 2).
- `createDocument` refuse les ids de cotes et de calques en double (`DUPLICATE_ID`) et une
  cote vers une pièce absente (`PART_NOT_FOUND`) ; `validateDocument` signale les ancres,
  points nommés et plages absents (`UNKNOWN_DIMENSION_TARGET`).
- Commandes : `SET_DIMENSION` (ajoute ou remplace par id), `REMOVE_DIMENSION`,
  `SET_REFERENCE`, `REMOVE_REFERENCE`. `REMOVE_PART` retire aussi les cotes de la pièce
  (l'inverse les rétablit) ; `INSERT_ANCHOR` / `REMOVE_ANCHOR` reportent les positions des
  cotes comme celles des repères.
- `ISvgExportOptions.dimensions?: boolean` (défaut `false`) et `dimensionFontSize?: number`
  (mm, défaut 3,5) : cotes en `<g>` séparé (lignes, flèches, `<text>`), au-dessus des pièces.
- `/schema` : `dimensionSchema`, `referenceImageSchema` ; `shapeDocumentSchema` et
  `shapeCommandSchema` étendus.

## 7. `/react`

```ts
/** Vue : `zoom` en pixels par millimètre, `offset` = position écran (px) de l'origine du
 * document. L'écran a y vers le bas, le document y vers le haut. */
export interface IViewport { readonly zoom: number; readonly offset: IVec2 }
export function worldToScreen(viewport: IViewport, point: IVec2): IVec2;
export function screenToWorld(viewport: IViewport, point: IVec2): IVec2;
/** Zoom de `factor` en gardant fixe le point écran `anchor` (molette, pincement). */
export function zoomViewportAt(viewport: IViewport, anchor: IVec2, factor: number, limits?: { readonly min?: number; readonly max?: number }): IViewport;
/** Vue qui montre `bounds` en entier dans `size` (px) avec une marge (px). */
export function fitViewport(bounds: IBounds, size: { readonly width: number; readonly height: number }, margin?: number): IViewport;

export const EEditorTool = {
  SELECT: "select", // sélectionner, déplacer, poignées, rectangle de sélection
  ADD_ANCHOR: "add-anchor", // clic sur un segment : insertAnchor
  DELETE_ANCHOR: "delete-anchor",
  CONVERT_ANCHOR: "convert-anchor", // clic : CORNER ↔ SMOOTH ; glisser : tire des poignées symétriques
  PAN: "pan",
  DIMENSION: "dimension", // deux clics : cote DISTANCE (aimantée)
  CALIBRATE: "calibrate", // deux clics sur le calque puis saisie de la distance
} as const;

export interface ISnapSettings extends Omit<ISnapOptions, "radius" | "origin"> {
  readonly enabled: boolean;
  readonly radius: number; // pixels, défaut 8
}
export interface IShapeEditorState {
  readonly editor: IEditorState; // document + historique (phase 2)
  readonly selection: Selection;
  readonly tool: EEditorTool;
  readonly viewport: IViewport;
  readonly snapping: ISnapSettings;
  readonly guides: readonly ISnapGuide[]; // aimantation active pendant un geste
  readonly announcement: string; // dernier message pour la région aria-live
}
export interface IShapeEditorStore {
  getState(): IShapeEditorState;
  subscribe(listener: () => void): () => void;
  execute(command: ShapeCommand, options?: IExecuteOptions): void; // erreurs : ShapeError levée, état inchangé
  undo(): void;
  redo(): void;
  setSelection(selection: Selection): void;
  setTool(tool: EEditorTool): void;
  setViewport(viewport: IViewport): void;
  setSnapping(settings: Partial<ISnapSettings>): void;
  replaceDocument(document: IShapeDocument): void; // ouvre un autre document (historique vidé)
}
export interface ICreateShapeEditorStoreOptions {
  readonly historyLimit?: number;
  readonly locale?: IEditorLocale; // défaut EDITOR_LOCALE_FR
  readonly onDocumentChange?: (document: IShapeDocument) => void; // sauvegarde, synchronisation
}
export function createShapeEditorStore(document: IShapeDocument, options?: ICreateShapeEditorStoreOptions): IShapeEditorStore;

/** Fournit le store aux hooks et au canevas (store créé par l'application, ou en interne à
 * partir de `document`). */
export function ShapeEditorProvider(props: IShapeEditorProviderProps): ReactElement;
export function useShapeEditorStore(): IShapeEditorStore; // @throws hors fournisseur
/** Lecture sélective : ne rend que si la valeur choisie change (égalité `Object.is` ou `equals`). */
export function useShapeEditor<T>(selector: (state: IShapeEditorState) => T, equals?: (a: T, b: T) => boolean): T;

export function useShapeDocument(): { document; execute; findPart };
export function useHistory(): { canUndo; canRedo; undo; redo; undoLabel?; redoLabel? };
export function useSelection(): { selection; setSelection; select(item, { additive? }); clear; selectAll };
export function useViewport(): { viewport; setViewport; zoomAt; panBy; fitToDocument(size); worldToScreen; screenToWorld };
export function useSnapping(): { settings; setSettings; guides };
export function useTool(): { tool; setTool };
export function useDimensions(): { dimensions; valueOf(id); setValue(id, value); add(dimension); remove(id) };
export function useReferenceImages(): { references; add; update; remove; calibrate(id, a, b, distance) };

/** Raccourcis clavier sur un élément (le canevas, ou toute la page). Défauts : Ctrl/Cmd+Z,
 * Ctrl/Cmd+Maj+Z et Ctrl/Cmd+Y, Suppr / Retour arrière, Ctrl/Cmd+D (dupliquer), Ctrl/Cmd+A,
 * Échap, V / A / D / C / H / M (outils), + / − / 0 (zoom, ajuster), flèches (0,1 mm ;
 * Maj : 1 mm ; Alt : 10 mm), Tab / Maj+Tab (ancre suivante / précédente). */
export const DEFAULT_SHORTCUTS: IShortcutBindings; // action → touches (« mod+z »…)
export function useShortcuts(target: RefObject<HTMLElement | null>, bindings?: Partial<IShortcutBindings>): void;

/** Contrôleur pointeur de l'outil actif (D-025) : reçoit des événements en coordonnées du
 * document, aimante, prévisualise et exécute les commandes (groupe = un geste). Utilisé par
 * `ShapeCanvas` ; exporté pour un rendu maison (SVG, Canvas 2D, WebGL). */
export interface IPointerInput { readonly point: IVec2; readonly screen: IVec2; readonly pointerId: number; readonly button: number; readonly shift: boolean; readonly alt: boolean; readonly mod: boolean }
export function usePointerController(): { down(input); move(input); up(input); cancel(); hover?: IHit };

/** Textes affichés et annoncés (outils, annonces aria-live, unités). */
export interface IEditorLocale { /* … */ }
export const EDITOR_LOCALE_FR: IEditorLocale;
export const EDITOR_LOCALE_EN: IEditorLocale;
```

- Le pointeur est unifié (Pointer Events : souris, stylet, tactile) : deux pointeurs actifs
  = pincement (zoom) et défilement à deux doigts ; molette = zoom autour du pointeur ;
  espace maintenu ou bouton du milieu = défilement.
- Accessibilité : le canevas est focalisable, Tab y parcourt les ancres de la pièce
  sélectionnée puis rend la main à la page ; chaque déplacement au clavier, changement
  d'outil ou cote modifiée est annoncé (« Ancre 3 : x 12,5 mm, y 40 mm »).

## 8. `/react-konva`

```ts
export interface ICanvasTheme {
  readonly colors: {
    readonly background;
    grid;
    gridMajor;
    part;
    partFill;
    selection;
    anchor;
    anchorFill;
    handle;
    guide;
    dimension;
    ruler;
    rulerText;
    error;
    warning;
    referenceFrame: string;
  };
  readonly sizes: {
    readonly anchor;
    handle;
    strokeWidth;
    selectionWidth;
    hitRadius;
    fontSize;
    rulerSize: number;
  }; // pixels
  readonly fontFamily: string;
}
export const DEFAULT_CANVAS_THEME: ICanvasTheme; // clair, neutre
export const DARK_CANVAS_THEME: ICanvasTheme;

/** Rendus substituables : chaque fonction reçoit l'élément, son état (sélectionné, survolé,
 * en erreur), la vue et le thème, et renvoie des nœuds react-konva. */
export interface ICanvasRenderers {
  readonly part?: (props: IPartRenderProps) => ReactNode;
  readonly anchor?: (props: IAnchorRenderProps) => ReactNode;
  readonly handle?: (props: IHandleRenderProps) => ReactNode;
  readonly dimension?: (props: IDimensionRenderProps) => ReactNode;
  readonly guide?: (props: IGuideRenderProps) => ReactNode;
  readonly issue?: (props: IIssueRenderProps) => ReactNode;
}
export interface IShapeCanvasProps {
  readonly width?: number; // défaut : taille du parent (ResizeObserver)
  readonly height?: number;
  readonly theme?: ICanvasTheme;
  readonly renderers?: ICanvasRenderers;
  readonly show?: { readonly grid?; rulers?; issues?; dimensions?; references?: boolean }; // tous vrais par défaut
  readonly "aria-label"?: string; // défaut : locale (« Éditeur de formes »)
  readonly className?: string;
}
/** Canevas de l'éditeur : calques Konva (références, grille, pièces, cotes, problèmes,
 * poignées, aides), règles graduées, région aria-live. Doit être sous `ShapeEditorProvider`. */
export function ShapeCanvas(props: IShapeCanvasProps): ReactElement;
```

Performance (60 images/s en glissant une ancre sur 500 ancres) : calques Konva séparés
(statique / sélection / aides), formes des pièces aplaties et mémoïsées par référence de
contour (partage structurel des documents), aides dessinées sans rerendu React.

## 9. Tests et validation

| Propriété ou scénario                                                                          | Où            |
| ---------------------------------------------------------------------------------------------- | ------------- |
| `snapPoint` ne déplace jamais un point de plus de `radius` ; sans cible, le point est inchangé | snap          |
| `screenToWorld ∘ worldToScreen` = identité ; `zoomViewportAt` garde le point visé fixe         | react         |
| `dimensionCommand` puis `measureDimension` = valeur demandée (DISTANCE, EDGE_LENGTH, EXTENT)   | dimension     |
| Les cotes gardent leur valeur après `INSERT_ANCHOR` (forme inchangée)                          | command       |
| `calibrateReference` : distance document entre `a` et `b` = `distance`, `a` immobile           | reference     |
| `moveSelectionCommand` puis l'inverse = document identique                                     | selection     |
| Export SVG avec cotes puis import : pièces inchangées (les cotes sont ignorées à l'import)     | io-svg        |
| Hooks (`renderHook`), contrôleurs de chaque outil (séquences d'événements pointeur)            | react (jsdom) |
| Rendu de `ShapeCanvas` (calques, rendus substituables, région aria-live)                       | react-konva   |
| E2E Playwright : dessiner, déplacer au clavier, annuler, cote pilotante ; 60 images/s mesurées | apps/docs     |

Couverture : 100 % pour `snap`, `selection`, `dimension`, `reference` (`STRICT_COVERAGE`),
90 % pour `/react` et `/react-konva`. Documentation : guide « Éditeur » (store, hooks,
outils, raccourcis), page `ShapeCanvas` avec démo live dans `BrowserOnly`.

## 10. Points à trancher dans la relecture

1. **Dépendances** : celles prévues (`react`, `react-dom`, `konva` ^10, `react-konva` ^19,
   `jsdom`, Testing Library) plus deux nouvelles : `@playwright/test` dans `apps/docs` (e2e
   exigés par le plan, navigateurs téléchargés en CI) et `vitest-canvas-mock` (le canevas de
   jsdom n'a pas de contexte 2D : sans lui, `ShapeCanvas` n'est pas testable en unitaire).
   `react-konva` 19 exige React ≥ 19.3 : `/react-konva` (et `/mui`) demanderaient React 19,
   `/react` resterait compatible React ≥ 18.
2. **Store** (D-023) : store externe avec sélecteurs, ou état React (`useReducer`) dans le
   fournisseur (plus simple, mais tout l'arbre se rend à chaque mouvement de pointeur) ?
3. **Cotes et calques dans le document** (D-024) ou état de l'éditeur seulement (non
   enregistrés, non annulables) ?
4. **Périmètre** : la spécification (§ 4.2, § 7.1) cite aussi les verrous (ancre, pièce),
   l'axe de symétrie actif, la vue en coupe et le rendu des matériaux en 2D. Proposition :
   verrou de pièce (`IPart.locked`) dans cette phase ; verrou d'ancre et symétrie active en
   phase 4 ; coupe en phase 5 (profils de bord) ; matériaux 2D en phase 6.
5. **Découpage** : une PR pour toute la phase, ou deux (3a : cœur, document, SVG, schéma ;
   3b : `/react`, `/react-konva`, démo, e2e) ?

## 11. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

| Dossier            | Exports | Ajouts par rapport à la proposition                                                         |
| ------------------ | ------- | ------------------------------------------------------------------------------------------- |
| `src/snap/`        | 10      | `ISnapTarget` (au lieu de `ISnapPoint`), `ICreateSnapIndexOptions`, `DEFAULT_SNAP_KINDS`    |
| `src/selection/`   | 16      | `IHitTestOptions` (avec `kinds`), `IDuplicateSelectionOptions`                              |
| `src/dimension/`   | 8       | `dimensionText` et `IDimensionTextOptions` (texte partagé canevas / SVG), `IDimensionArrow` |
| `src/reference/`   | 4       | `ICreateReferenceImageOptions`                                                              |
| `src/react/`       | 50      | une interface de résultat par hook, `IZoomLimits`, aperçus et calibration (voir ci-dessous) |
| `src/react-konva/` | 12      | une interface de propriétés par rendu (`IPartRenderProps`…)                                 |

Les **modèles** vivent dans `document` (`Dimension`, `PointRef`, `EDimensionKind`,
`EDimensionDrive`, `IReferenceImage`, `IAnchorRef`) : le document les contient, et
`document` ne peut pas importer `dimension`, `reference` ni `selection`, qui l'importent
(pas de dépendance circulaire). `document` passe à 35 exports : au-delà de la quinzaine du
`CLAUDE.md`, à trancher en relecture.

`/react` (50) dépasse aussi la quinzaine : les hooks et leurs interfaces de résultat vont par
paires. Proposition : le garder tel quel, un sous-chemin étant déjà un découpage.

Éléments privés : dans `/react`, les gestes de chaque outil (`select-gesture`,
`anchor-gestures`, `two-click-gestures`, `pan-gesture`, `pinch-gesture`, `handle-gesture`),
l'aimantation d'un geste, les actions de sélection, de vue et de raccourci, la lecture des
touches (`match-shortcut`) ; dans `/react-konva`, les calques (scène, annotations, édition,
règles), les graduations, la grille, la géométrie écran des cotes, la position des problèmes,
le tracé des contours, les rendus par défaut et les hooks de taille, molette, espace et
ajustement initial.

### Changements d'API ou de comportement

- **Verrou de pièce** : `IPart.locked` et la commande `SET_PART_LOCKED` ; une pièce verrouillée
  n'est ni atteinte au pointeur, ni sélectionnée au rectangle ou par « tout sélectionner », ni
  déplacée, supprimée ou pilotée (`NOT_DRIVABLE`) ; le canevas la dessine avec
  `colors.partLocked`.
- **Aimantation** : `snapPoint` combine alignement, angle et grille par axe ; un point peut
  donc bouger de `radius · √2` (x et y chacun à moins de `radius`), et non `radius` (propriété
  du § 9 ajustée).
- **Problèmes du document** : `IDocumentIssue.dimensionId` identifie la cote visée par
  `UNKNOWN_DIMENSION_TARGET`.
- **Historique** : un `BATCH` dont toutes les sous-commandes ont une clé de compaction reçoit
  une clé composée ; glisser plusieurs ancres reste une seule entrée.
- **Store** : en plus du § 7, `locale`, `createId` (ids des ancres et des cotes créées),
  `setGuides`, `setPreview` (`IEditorPreview` : rectangle de sélection ou mesure en cours,
  `EEditorPreviewKind`), `requestCalibration` (`ICalibrationRequest`, en attente de la
  distance réelle) et `announce` ; options `viewport`, `tool`, `snapping` et `createId`.
  `execute` lève toujours la `ShapeError` ; les gestes et les raccourcis passent par une
  exécution protégée qui **annonce** le refus (« Impossible : … ») au lieu de lever.
- **Hooks** : `useDimensions` reçoit `textOf` ; `useReferenceImages` reçoit `calibration` et
  `cancelCalibration` ; `useViewport().fitToDocument(size, margin?)`.
- **Pointeur** : `createPointerController(store, options)` est public (rendu maison sans
  React), avec `IPointerController` et `IPointerControllerOptions` (`hitRadius`, `onHover`) ;
  `usePointerController(options)` (`IUsePointerControllerOptions`) renvoie le contrôleur et
  l'élément survolé. `alt` suspend l'aimantation ; `mod` fait sélectionner des ancres au
  rectangle ; Maj ajoute à la sélection.
- **Raccourcis** : actions nommées par `EShortcutAction` (`UNDO`, `NUDGE_LEFT`,
  `NEXT_ANCHOR`…), touches au format `KeyboardEvent.key` en minuscules (`mod+shift+z`).
- **Locales** : messages à gabarits (`"{count} éléments sélectionnés"`).
- **Canevas** : couleurs `partLocked` et `hover` ajoutées au thème ; prop `fitOnMount` (vrai
  par défaut) ; pièces dessinées en millimètres sous une transformation de vue commune et
  mémoïsées par valeur de leur matrice (au lieu de formes aplaties), validation différée
  (`useDeferredValue`) ; `Stage` sans écoute d'événements (le pointeur est géré par le
  conteneur).
- **Build** : budgets relevés (D-029) ; les sous-chemins importent le cœur et les autres
  sous-chemins par le nom du package (D-030).

### Documentation et e2e

- Guide « Éditeur » et page `ShapeCanvas` (démo live : outils, annuler, cote pilotante).
- E2E Playwright (`apps/docs/e2e/`) : ajout d'ancre, déplacement au clavier, annulation,
  cote pilotante, et intervalle médian entre images ≤ 18,3 ms (60 images/s) pendant un
  glisser.
- La doc liait les `dist/` du monorepo par symlink et les faisait passer par Babel en mode
  `loose` (`[...set]` devenait `[].concat(set)`), ce qui cassait le déplacement de la
  sélection dans la démo : le plugin `workspaceDistPlugin` les exclut. Un consommateur npm
  n'est pas concerné (`node_modules` n'est pas transpilé).
