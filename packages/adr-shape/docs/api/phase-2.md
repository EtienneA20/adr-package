# Proposition d'API : phase 2 (document, schéma, historique, SVG)

Statut : **validée** (points du § 9 tranchés le 2026-12-14 : recommandations retenues, voir
D-017 à D-021). Les TSDoc ci-dessous sont résumés ; le code a le TSDoc complet exigé par le
`CLAUDE.md` racine.

Tout est exporté par le point d'entrée principal, sauf les schémas Zod (`/schema`). Les
conventions de la phase 1 restent : millimètres, radians, objets en lecture seule sans
`Object.freeze`, aucune entrée modifiée, `createId` injectable, `ShapeError` pour les
paramètres invalides, listes de problèmes localisés pour les défauts de données.

## 0. Décisions proposées

| Réf.  | Décision                                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-017 | Un document contient directement ses pièces : l'« assemblage » est le placement relatif des pièces, résolu par une fonction, sans objet `IAssembly` séparé.                                |
| D-018 | Placement d'une pièce : soit **libre** (position, rotation, miroir), soit **ancré** sur un point nommé d'une autre pièce. Les cycles d'ancrage sont refusés à l'entrée (commande, schéma). |
| D-019 | Commandes : union fermée de commandes fines et sérialisables ; l'inverse est calculé à l'application (exact : valeur précédente ou instantané de la pièce).                                |
| D-020 | Version de schéma figée à `1` jusqu'à la publication (phase 8) : les champs ajoutés d'ici là (volume, matériau) ne créent pas de migration ; le système de migrations est testé à part.    |
| D-021 | Lecture et écriture XML de SVG maison (aucune dépendance), limitées et sans DTD, pour rester pur (Node, Web Worker, sans `DOMParser`).                                                     |

## 1. Catégories

| Dossier              | Sous-chemin | Contenu                                                              | Éléments |
| -------------------- | ----------- | -------------------------------------------------------------------- | -------- |
| `src/document/`      | principal   | Pièces, placements, document, résolution de l'assemblage, validation | ~15      |
| `src/serialize/`     | principal   | Sérialisation JSON déterministe                                      | 3        |
| `src/command/`       | principal   | Commandes sérialisables et leur application                          | ~6       |
| `src/history/`       | principal   | Historique annuler / refaire avec regroupement                       | ~8       |
| `src/io-svg/`        | principal   | Import / export SVG 1:1                                              | ~8       |
| `src/schema/`        | `/schema`   | Schémas Zod, lecture validée, migrations                             | ~12      |
| `src/xml/`           | privé       | Lecteur XML minimal et sûr (D-021)                                   | —        |
| `src/svg-path-data/` | privé       | Lecture et écriture de l'attribut `d` (toutes les commandes SVG)     | —        |

Nouveaux codes d'erreur (`EShapeErrorCode`) : `PART_NOT_FOUND`, `NAMED_POINT_NOT_FOUND`,
`DUPLICATE_ID`, `INVALID_PLACEMENT` (cycle ou cible absente), `INVALID_DOCUMENT` (lecture
validée), `UNSUPPORTED_SCHEMA_VERSION`, `INVALID_SVG` (XML illisible ou limites dépassées).

## 2. `document`

```ts
/** Placement libre : miroir (symétrie d'axe y local), puis rotation, puis translation. */
export interface IFreePlacement {
  readonly kind: typeof EPlacementKind.FREE;
  readonly position: IVec2; // mm
  readonly rotation: number; // radians
  readonly mirrored: boolean;
}

/**
 * Placement ancré : le point nommé `point` de cette pièce coïncide avec le point nommé
 * `targetPoint` de la pièce `targetPartId`, avec une rotation relative au repère de la cible
 * (et un miroir éventuel). Déplacer la cible déplace la pièce.
 */
export interface IAnchoredPlacement {
  readonly kind: typeof EPlacementKind.ANCHORED;
  readonly targetPartId: string;
  readonly targetPoint: string; // nom d'un point nommé de la cible
  readonly point: string; // nom d'un point nommé de cette pièce
  readonly rotation: number;
  readonly mirrored: boolean;
}

export const EPlacementKind = { FREE: "free", ANCHORED: "anchored" } as const;
export type IPlacement = IFreePlacement | IAnchoredPlacement;

export interface IPart {
  readonly id: string;
  readonly name: string;
  readonly contour: IContour; // coordonnées locales de la pièce
  readonly namedPoints: readonly INamedPoint[]; // noms uniques dans la pièce
  readonly edgeRanges: readonly IEdgeRange[]; // noms uniques dans la pièce
  readonly placement: IPlacement;
  readonly metadata: Readonly<Record<string, unknown>>; // valeurs JSON uniquement
  // Phases 5 et 6 : volume (épaisseur, profils de bord) et matériau, ajoutés en champs
  // optionnels (D-020).
}

export interface IGridSettings {
  readonly spacing: number; // pas principal (mm), défaut 10
  readonly subdivisions: number; // sous-divisions par pas, défaut 10
}

export interface IShapeDocument {
  readonly schemaVersion: typeof SCHEMA_VERSION; // 1 (D-020)
  readonly displayUnit: ELengthUnit; // unité d'affichage préférée, défaut MILLIMETER
  readonly parts: readonly IPart[]; // ordre de dessin
  readonly grid: IGridSettings;
  readonly metadata: Readonly<Record<string, unknown>>;
}

export const SCHEMA_VERSION = 1;
export const DEFAULT_GRID: IGridSettings;

export interface ICreatePartOptions extends IIdOptions {
  readonly id?: string;
  readonly name?: string; // défaut "Pièce"
  readonly namedPoints?: readonly INamedPoint[];
  readonly edgeRanges?: readonly IEdgeRange[];
  readonly placement?: IPlacement; // défaut : libre, à l'origine
  readonly metadata?: Readonly<Record<string, unknown>>;
}
/** @throws DUPLICATE_ID si deux points nommés (ou deux plages) portent le même nom. */
export function createPart(contour: IContour, options?: ICreatePartOptions): IPart;
export function freePlacement(
  position?: IVec2,
  rotation?: number,
  mirrored?: boolean,
): IFreePlacement;

export interface ICreateDocumentOptions {
  readonly parts?: readonly IPart[];
  readonly displayUnit?: ELengthUnit;
  readonly grid?: IGridSettings;
  readonly metadata?: Readonly<Record<string, unknown>>;
}
/** @throws DUPLICATE_ID (ids de pièces), INVALID_PLACEMENT (cible absente, cycle). */
export function createDocument(options?: ICreateDocumentOptions): IShapeDocument;

/** Pièce par id. @throws PART_NOT_FOUND. */
export function findPart(document: IShapeDocument, partId: string): IPart;

/**
 * Matrice locale → monde de chaque pièce, en suivant les ancrages (tri topologique ; une
 * pièce ancrée suit sa cible). @throws INVALID_PLACEMENT, NAMED_POINT_NOT_FOUND.
 */
export function resolvePlacements(document: IShapeDocument): ReadonlyMap<string, IMatrix2D>;
/** Contour d'une pièce dans le repère du document (orientation rétablie si miroir). */
export function partWorldContour(document: IShapeDocument, partId: string): IContour;
/** Boîte englobante de toutes les pièces placées. */
export function documentBounds(document: IShapeDocument): IBounds | undefined;

/**
 * Problèmes du document, chacun rattaché à sa pièce : ceux de `validateContour` (avec les
 * points nommés et plages de la pièce), plus ancrage vers un point nommé absent.
 */
export interface IDocumentIssue extends IValidationIssue {
  readonly partId: string;
}
export function validateDocument(
  document: IShapeDocument,
  options?: IFlattenOptions & { readonly minSegmentLength?: number },
): readonly IDocumentIssue[];
```

Nouveau code de validation : `UNKNOWN_NAMED_POINT` (ancrage vers un point nommé absent).
Les cycles n'ont pas de code : ils ne peuvent pas entrer dans un document (D-018).

Choix discutables :

- Les points nommés et plages vivent dans la **pièce** (ils désignent des ancres de son
  contour) et non dans le contour, qui reste purement géométrique.
- `metadata` n'accepte que des valeurs JSON (vérifié par `serializeDocument` et le schéma).

## 3. `serialize`

```ts
export interface ISerializeOptions {
  /** Décimales des nombres (défaut 6 : le nanomètre en mm). */
  readonly decimals?: number;
  /** Indentation (défaut 2 ; 0 pour une ligne). */
  readonly indent?: number;
}
/**
 * JSON déterministe : clés triées, nombres arrondis à `decimals` (−0 écrit 0), tableaux dans
 * leur ordre. Deux documents égaux donnent la même chaîne : diffs lisibles, comparaison par
 * égalité de chaînes. @throws INVALID_ARGUMENT si une métadonnée n'est pas une valeur JSON
 * (fonction, `undefined`, nombre non fini, référence circulaire).
 */
export function serializeDocument(document: IShapeDocument, options?: ISerializeOptions): string;
/** Même règle pour une valeur JSON quelconque (pièce, commande, historique). */
export function stableStringify(value: unknown, options?: ISerializeOptions): string;
```

La lecture est dans `/schema` (`parseShapeDocument`) : lire un JSON sans le valider
reviendrait à faire confiance à une donnée externe.

## 4. `command`

```ts
export const EShapeCommandType = {
  // Document
  SET_DISPLAY_UNIT: "set-display-unit",
  SET_GRID: "set-grid",
  SET_DOCUMENT_METADATA: "set-document-metadata",
  // Pièces
  ADD_PART: "add-part", // { part, index? }
  REMOVE_PART: "remove-part", // { partId } ; refusé si une pièce y est ancrée
  MOVE_PART_IN_ORDER: "move-part-in-order", // { partId, index }
  RENAME_PART: "rename-part", // { partId, name }
  SET_PART_METADATA: "set-part-metadata", // { partId, metadata }
  SET_PLACEMENT: "set-placement", // { partId, placement } ; refusé si cycle
  // Géométrie (une ancre est désignée par partId + anchorId)
  SET_CONTOUR: "set-contour", // { partId, contour } : résultat de toute opération d'edit
  MOVE_ANCHOR: "move-anchor", // { partId, anchorId, position }
  SET_HANDLE: "set-handle", // { partId, anchorId, side, handle }
  SET_ANCHOR_KIND: "set-anchor-kind", // { partId, anchorId, kind }
  INSERT_ANCHOR: "insert-anchor", // { partId, location, anchorId } : id fourni
  REMOVE_ANCHOR: "remove-anchor", // { partId, anchorId }
  // Repères
  SET_NAMED_POINT: "set-named-point", // { partId, point } : ajoute ou remplace par nom
  REMOVE_NAMED_POINT: "remove-named-point", // { partId, name } ; refusé s'il sert d'ancrage
  SET_EDGE_RANGE: "set-edge-range",
  REMOVE_EDGE_RANGE: "remove-edge-range",
  // Composition
  BATCH: "batch", // { commands } : appliquées dans l'ordre, annulées ensemble
  RESTORE_PART: "restore-part", // { part } : inverse exact des opérations non réversibles
} as const;

/** Union discriminée par `type` : une interface par commande (`IMoveAnchorCommand`…). */
export type ShapeCommand = ISetDisplayUnitCommand | … | IRestorePartCommand;

export interface ICommandResult {
  readonly document: IShapeDocument;
  /** Commande qui annule exactement celle-ci sur `document`. */
  readonly inverse: ShapeCommand;
}
/**
 * Applique une commande (pure). Les positions des points nommés et des plages de la pièce
 * suivent les changements de topologie (`remapLocation`) ; un repère dont la position
 * disparaît est retiré. @throws PART_NOT_FOUND, ANCHOR_NOT_FOUND, NAMED_POINT_NOT_FOUND,
 * DUPLICATE_ID, INVALID_PLACEMENT, INVALID_PATH.
 */
export function applyCommand(document: IShapeDocument, command: ShapeCommand): ICommandResult;
/** Applique une suite de commandes (rejeu d'un journal). */
export function applyCommands(document: IShapeDocument, commands: readonly ShapeCommand[]): IShapeDocument;
```

Points de conception :

- **Déterminisme** : une commande contient tout ce qu'il faut pour être rejouée à
  l'identique (l'id de l'ancre insérée est dans la charge utile, pas généré à l'application).
  Rejouer un journal sur le même document donne le même document.
- **Inverse exact** : la valeur précédente quand l'opération est réversible (`MOVE_ANCHOR`
  vers l'ancienne position, `RENAME_PART`…), sinon un instantané `RESTORE_PART` (une
  suppression d'ancre réajuste la courbe : la réinsérer ne rendrait pas la même forme).
- `SET_CONTOUR` permet d'enregistrer n'importe quelle opération d'`edit` (`offsetContour`,
  `scaleToSize`, `mirrorComplete`…) sans une commande par fonction ; les commandes fines
  existent pour les gestes fréquents de l'éditeur, plus compacts dans un journal.
- Pas de registre de commandes personnalisées en v1 (une application compose avec `BATCH`
  et `SET_CONTOUR`).

## 5. `history`

```ts
export interface IHistoryEntry {
  readonly commands: readonly ShapeCommand[];
  readonly inverses: readonly ShapeCommand[]; // dans l'ordre d'annulation
  readonly group?: string;
  readonly label?: string; // libellé affichable (« Déplacer l'ancre »)
}
export interface IHistory {
  readonly past: readonly IHistoryEntry[];
  readonly future: readonly IHistoryEntry[];
  readonly limit: number; // entrées gardées (défaut 100)
}
export interface IEditorState {
  readonly document: IShapeDocument;
  readonly history: IHistory;
}
export interface IExecuteOptions {
  /**
   * Regroupe avec l'entrée précédente si elle porte le même `group` (un glisser = une entrée).
   * Les commandes successives de même type et même cible sont fusionnées (seule la dernière
   * est gardée, avec le premier inverse) pour qu'un long glisser reste léger.
   */
  readonly group?: string;
  readonly label?: string;
}
export const DEFAULT_HISTORY_LIMIT = 100;
export function createHistory(options?: { readonly limit?: number }): IHistory;
export function createEditorState(
  document: IShapeDocument,
  options?: { readonly limit?: number },
): IEditorState;
/** Applique, empile l'entrée, vide `future`. */
export function execute(
  state: IEditorState,
  command: ShapeCommand,
  options?: IExecuteOptions,
): IEditorState;
export function undo(state: IEditorState): IEditorState; // sans effet si rien à annuler
export function redo(state: IEditorState): IEditorState;
export function canUndo(history: IHistory): boolean;
export function canRedo(history: IHistory): boolean;
/** Termine le groupe courant : la prochaine commande ouvre une nouvelle entrée. */
export function closeGroup(history: IHistory): IHistory;
```

Le hook `useHistory` de la phase 3 s'appuiera dessus. L'historique est sérialisable
(`stableStringify`) : une application peut le sauvegarder avec un brouillon.

## 6. `io-svg`

```ts
export interface ISvgExportOptions {
  readonly partIds?: readonly string[]; // défaut : toutes les pièces
  readonly decimals?: number; // défaut 3 (micromètre)
  readonly margin?: number; // mm autour de la boîte englobante, défaut 0
  readonly stroke?: string; // couleur du trait, défaut "#000"
  readonly strokeWidth?: number; // mm, défaut 0.1 (épaisseur « filaire » des découpeuses)
  readonly fill?: string; // défaut "none"
}
/**
 * SVG à l'échelle 1:1 (`width` / `height` en mm, `viewBox` en mm). Une pièce = un `<path>`
 * (extérieur et trous en sous-tracés, `fill-rule="evenodd"`), placé dans le repère du
 * document, y retourné vers le bas sans attribut `transform` (lisible par les logiciels de
 * découpe). Les segments droits deviennent `L`, les segments avec origine d'arc `A`, les
 * autres `C`. Chaque `<path>` porte `id` et `data-name` de la pièce.
 */
export function exportSvg(document: IShapeDocument, options?: ISvgExportOptions): string;

export const ESvgImportWarningCode = {
  UNSUPPORTED_ELEMENT: "unsupported-element", // text, image, use, clipPath…
  OPEN_PATH_IGNORED: "open-path-ignored",
  ELLIPTIC_ARC_APPROXIMATED: "elliptic-arc-approximated", // arc non circulaire : cubiques sans origine d'arc
  UNKNOWN_UNIT: "unknown-unit", // unités absentes : px à 96 dpi
  STYLE_IGNORED: "style-ignored",
} as const;
export interface ISvgImportWarning {
  readonly code: ESvgImportWarningCode;
  readonly message: string;
  readonly element?: string; // nom et id de l'élément concerné
}
export interface ISvgImportOptions extends IIdOptions {
  readonly tolerance?: number; // approximation des arcs elliptiques, défaut DEFAULT_ARC_TOLERANCE
  readonly dpi?: number; // pour les unités px sans viewBox, défaut DEFAULT_DPI
  readonly maxBytes?: number; // défaut 5 Mo
  readonly maxElements?: number; // défaut 10 000
}
export interface ISvgImportResult {
  readonly document: IShapeDocument;
  readonly warnings: readonly ISvgImportWarning[];
}
/**
 * Lit un SVG (donnée non fiable) : `path` (toutes les commandes, relatives comprises),
 * `rect` (coins arrondis), `circle`, `ellipse`, `line`, `polyline`, `polygon`, groupes et
 * transformations (`matrix`, `translate`, `scale`, `rotate`, `skewX`, `skewY`), unités de
 * `width` / `height` / `viewBox`. Les sous-tracés fermés sont regroupés en contours par
 * imbrication (profondeur paire : extérieur, impaire : trou) ; un contour = une pièce, nommée
 * d'après `data-name` ou `id`. Aucune ressource externe n'est chargée, aucune DTD lue.
 * @throws INVALID_SVG (XML illisible, racine absente, limites dépassées).
 */
export function importSvg(svg: string, options?: ISvgImportOptions): ISvgImportResult;
```

Les **cotes** de l'export (« et cotes en option » du plan) dépendent du modèle de cote, conçu
avec l'éditeur en phase 3 : voir la question 3.

## 7. `/schema` (zod ≥ 4, peerDependency optionnelle déjà prévue par D-006)

```ts
export const vec2Schema: z.ZodType<IVec2>;
export const anchorSchema: z.ZodType<IAnchor>; // ids, types, origine d'arc
export const pathSchema: z.ZodType<IPath>;
export const contourSchema: z.ZodType<IContour>; // ids d'ancres uniques dans le contour
export const partSchema: z.ZodType<IPart>; // noms de repères uniques, positions sur des ancres existantes
export const shapeDocumentSchema: z.ZodType<IShapeDocument>; // ids de pièces uniques, ancrages sans cycle
export const shapeCommandSchema: z.ZodType<ShapeCommand>; // commandes reçues du réseau
export const historySchema: z.ZodType<IHistory>;

export interface IMigration {
  readonly from: number;
  readonly to: number; // from + 1
  readonly migrate: (document: Record<string, unknown>) => Record<string, unknown>;
}
/**
 * Porte un document brut à `SCHEMA_VERSION` en enchaînant les migrations (aucune en v1).
 * @throws UNSUPPORTED_SCHEMA_VERSION (version absente, future ou sans chemin de migration).
 */
export function migrateDocument(input: unknown, migrations?: readonly IMigration[]): unknown;
/** Migre puis valide. @throws INVALID_DOCUMENT (détails : problèmes Zod), UNSUPPORTED_SCHEMA_VERSION. */
export function parseShapeDocument(input: unknown): IShapeDocument;
export type ParseShapeDocumentResult =
  | { readonly success: true; readonly document: IShapeDocument }
  | { readonly success: false; readonly error: ShapeError };
export function safeParseShapeDocument(input: unknown): ParseShapeDocumentResult;
```

Les schémas contrôlent la **structure** (types, ids, références) ; la validité géométrique
reste l'affaire de `validateDocument`. Messages d'erreur Zod en français (`z.config` local au
schéma, sans toucher la configuration globale de l'application).

## 8. Tests par propriétés (fast-check)

| Propriété                                                                                          | Catégorie |
| -------------------------------------------------------------------------------------------------- | --------- |
| `serializeDocument(parseShapeDocument(JSON.parse(serializeDocument(d)))) === serializeDocument(d)` | serialize |
| Deux documents égaux à l'ordre des clés près donnent la même chaîne                                | serialize |
| `applyCommand` puis l'inverse rend un document structurellement égal                               | command   |
| Rejouer un journal de commandes donne le même document                                             | command   |
| `undo` puis `redo` rend le même état ; `redo` après une nouvelle commande est impossible           | history   |
| Export SVG puis import : mêmes contours monde à la tolérance près (ancres et poignées)             | io-svg    |
| Une pièce ancrée suit sa cible : le point nommé reste confondu avec le point cible                 | document  |
| Tout document généré passe `shapeDocumentSchema`                                                   | schema    |

## 9. Points à trancher dans la relecture

1. **Assemblage** (D-017, D-018) : document à pièces directes avec placements libres ou
   ancrés, sans objet `IAssembly` : convient-il ?
2. **Commandes** (D-019) : la liste du § 4 (commandes fines + `SET_CONTOUR` + `BATCH`) vous
   convient-elle, ou préférez-vous moins de types (tout passer par `SET_CONTOUR`) ?
3. **Cotes dans l'export SVG** : (a) reporter l'option à la phase 3, où le modèle de cote est
   conçu avec l'éditeur (recommandé) ; (b) définir dès maintenant un modèle de cote minimal
   (distance entre deux points, longueur de plage) pour l'exporter.
4. **Version de schéma** (D-020) : figée à 1 jusqu'à la publication ?
5. **Import SVG** : les sous-tracés ouverts sont ignorés avec un avertissement (une pièce
   doit être fermée). Faut-il plutôt les garder comme pièces ouvertes (gravures, traits de
   pliage) ?
6. **XML maison** (D-021) plutôt qu'une dépendance (`fast-xml-parser`, `saxes`) : d'accord ?

## 10. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

| Dossier          | Exports | Ajouts par rapport à la proposition                                                      |
| ---------------- | ------- | ---------------------------------------------------------------------------------------- |
| `src/document/`  | 22      | `namedPointPosition`, `IValidateDocumentOptions` ; `IPlacement` renommé `Placement`      |
| `src/serialize/` | 3       |                                                                                          |
| `src/command/`   | 26      | une interface exportée par commande (`IMoveAnchorCommand`…), annoncées au § 4 sans liste |
| `src/history/`   | 13      |                                                                                          |
| `src/io-svg/`    | 7       |                                                                                          |
| `src/schema/`    | 13      | `vec2Schema` documenté à part ; `/schema` exporte aussi les types de ses résultats       |

`command` (26, dont 21 interfaces de commande) et `document` (22) dépassent la quinzaine
d'éléments du `CLAUDE.md` du package. Les interfaces de commande ne se séparent pas de
l'union `ShapeCommand` sans dépendance circulaire ; les deux catégories restent telles
quelles (relecture de la PR).

Catégories privées ajoutées (`@internal`, liste `PURE` d'ESLint, `STRICT_COVERAGE`) :

- `id` : génération séquentielle d'ids, partagée par `create`, `document` et `io-svg` ;
- `xml` : lecteur XML minimal et sûr (D-021) : entités prédéfinies et références
  numériques seulement, commentaires, instructions de traitement, CDATA et DOCTYPE ignorés
  sans être interprétés, nombre d'éléments borné, parcours itératif (aucune pile d'appels
  exposée à un document profond) ;
- `svg-path-data` : lecture de l'attribut `d` (toutes les commandes, quadratiques élevées en
  cubiques, réflexions `S` / `T`, arcs dégénérés retirés ou changés en droites).

Éléments privés dans les catégories publiques : `placement-issues` (document),
`command-handler`, `part-update`, `document-commands`, `geometry-commands`,
`mark-commands`, `part-commands` (command), `compaction-key` (history), et dans `io-svg` la
lecture des longueurs, transformations, `viewBox`, formes, arcs, sous-tracés et imbrications.
`assert` reçoit `defined` (valeur présente, sinon `INVALID_ARGUMENT`) et `assertArgument`
(contrôle générique d'un paramètre).

### Changements d'API ou de comportement

- **`Placement`** et non `IPlacement` : le préfixe `I` est réservé aux interfaces ; une union
  de types suit la règle des types (`ShapeCommand`, `ParseShapeDocumentResult`).
- **`namedPointPosition(part, name)`** : position locale d'un point nommé, utilisée par
  `resolvePlacements` et utile aux applications (afficher un point d'accroche).
- **`IValidateDocumentOptions`** nomme l'intersection `IFlattenOptions & { minSegmentLength }`
  du § 2 (documentée, réutilisable).
- **Codes de validation** : `UNKNOWN_NAMED_POINT` (prévu) et `INVALID_PLACEMENT` (cible
  absente ou cycle dans un document construit sans `createDocument`, par exemple désérialisé
  sans schéma) ; une ancre en double dans un contour donne `DUPLICATE_ANCHOR_ID`.
- **Repères et topologie** : le § 4 prévoyait de retirer un repère dont la position
  disparaît. Les contours étant toujours fermés, `insertAnchor` et `removeAnchor` reportent
  toujours une position (sur le segment fusionné pour un retrait) : aucun repère n'est
  retiré.
- **`closeGroup`** retire le `group` de l'entrée du dessus (libellé gardé) au lieu de tenir
  un état « groupe fermé » à part : l'historique reste une simple donnée sérialisable.
- **`IHistory.future`** est rangé de la prochaine entrée à refaire à la plus lointaine
  (`future[0]` est refaite en premier).
- **Fusion des commandes** (`execute` avec `group`) : limitée aux commandes pour lesquelles
  appliquer A puis B équivaut à B seul et l'inverse de A annule les deux (`MOVE_ANCHOR`,
  `SET_HANDLE`, `SET_PLACEMENT`, `RENAME_PART`, réglages du document…) ; les autres
  s'ajoutent à l'entrée du groupe.
- **Migrations** : `IMigration.from` / `to` acceptent tout entier (les tests enchaînent des
  migrations fictives −1 → 0 → 1, D-020) ; `migrateDocument` lève `INVALID_DOCUMENT` si
  l'entrée n'est pas un objet (et `UNSUPPORTED_SCHEMA_VERSION` pour une version absente, non
  entière, future ou sans chemin de migration).
- **Messages Zod en français** : la locale `fr` de Zod est passée à chaque lecture
  (`safeParse(input, { error })`) plutôt que par `z.config`, qui modifierait la
  configuration globale de l'application. Les schémas utilisés directement gardent la locale
  de l'application.
- **Export SVG** : la boîte englobante (`width`, `height`, `viewBox`) est calculée
  **exactement** sur les arcs (extrémités et points cardinaux balayés) : celle des cubiques
  qui les approchent dépassait le cercle de quelques micromètres (un disque de 10 mm sortait
  à 10,001 mm).
- **Import SVG** :
  - un sous-tracé qui revient à son point de départ sans `Z` est traité comme fermé (cas
    fréquent des fichiers exportés par les logiciels de dessin) ;
  - un `svg` imbriqué est décalé par `x` / `y`, mais sa propre `viewBox` n'est pas lue
    (avertissement non émis : cas rare, à revoir si un fichier réel l'exige) ;
  - l'origine du document est le coin inférieur gauche de la zone d'affichage (y retourné
    autour de sa hauteur), ce qui rend l'aller-retour export / import exact ;
  - les arcs circulaires gardent leur origine d'arc (y compris après une transformation
    similitude) ; les arcs elliptiques deviennent des cubiques sans origine
    (`ELLIPTIC_ARC_APPROXIMATED`).

### Taille du cœur

Avec `io-svg`, le point d'entrée principal entier dépassait les 25 kB (minifié + gzip) de la
spécification. Budgets désormais par usage (D-022) : cœur sans les formats de fichier
18,3 kB / 25 kB, format SVG 17,2 kB / 18 kB, point d'entrée entier 26,2 kB / 35 kB, `/schema`
3,5 kB / 10 kB.
