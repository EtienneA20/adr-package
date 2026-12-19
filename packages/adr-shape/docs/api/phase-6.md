# Proposition d'API : phase 6 (matériaux, textures, formats de fabrication)

Statut : **validée** le 2026-12-16 (réponses au § 10). Les TSDoc ci-dessous sont
résumés ; le code aura le TSDoc complet exigé par le `CLAUDE.md` racine.

> Noms revus en phase 7 : certains éléments cités ici ont été renommés ou retirés
> ([`phase-7.md`](phase-7.md), § 3). `SKILLS.md` fait foi.

La phase habille les pièces et ouvre les formats de fabrication :

- **Matériaux** (cœur) : description indépendante du moteur de rendu (`IMaterial`), motifs de
  surface le long d'un bord (`ISurfacePattern`), catalogue abstrait (`IMaterialCatalog`),
  matériaux embarqués dans le document. Rendu en 3D (`/three`, `ShapeViewer`) et en 2D
  (`ShapeCanvas`), choix dans l'interface (`MaterialPicker`, `MaterialPanel`, `/mui`).
- **Textures** : algorithmes purs sur tampons de pixels (`/texture`), lecture / écriture de
  fichiers avec `sharp` (`/texture-node`).
- **Formats** (cœur) : import / export DXF, gabarit imprimable multipage avec calibration ;
  export PNG 2D et menu d'export complet (`/mui`).

Hors périmètre, comme prévu par le plan : démos de référence complètes (phase 7), KTX2 (après
la v1, D-049).

## 0. Décisions

Validées le 2026-12-16 (réponses A à H à la proposition de phase) :

| Réf.  | Décision                                                                                                                                                                                                                                                                                |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-048 | **Matériaux embarqués dans le document** : `IShapeDocument.materials` (copies des matériaux utilisés, document autonome et sérialisable) ; la pièce y fait référence (`IPart.appearance`), avec un matériau par défaut et des remplacements par zone. Sans migration de schéma (D-020). |
| D-049 | **KTX2 reporté après la v1** : il exige un encodeur (dépendance) et un transcodeur WebAssembly côté three.js ; WebP suffit pour un configurateur. Ajout possible sans rupture (format de `writeImage`, chargeur optionnel).                                                             |
| D-050 | **DXF dans la v1** (question ouverte n° 1 de la spécification) : import et export, R12 par défaut, R2000 en option.                                                                                                                                                                     |
| D-051 | **Formats dans le point d'entrée principal** : DXF et gabarit restent dans `src/index.ts` (tree-shaking, `sideEffects: false`), avec chacun leur budget ; la limite du point d'entrée entier est relevée (logique de D-022).                                                            |
| D-052 | **Textures des démos** : quelques textures CC0 (Poly Haven ou ambientCG), WebP 1K (≈ 100 kB chacune), dans `apps/docs/static/textures/` avec leur licence.                                                                                                                              |
| D-053 | **Validation DXF** : ouverture dans LibreCAD par l'utilisateur, consignée dans la doc ; contrôle automatique complémentaire par `ezdxf` (outil Python, hors du dépôt, sur le poste de développement).                                                                                   |
| D-054 | **Gabarit en SVG et HTML** : un SVG par page en mm et une page HTML (`@page`) ; le PDF s'obtient par l'impression du navigateur à 100 %, sans dépendance. Test e2e par `page.pdf()` de Playwright (nombre et format des pages) ; impression réelle vérifiée à la main.                  |
| D-055 | **Une seule PR** pour la phase, après la fusion de la phase 5 (faite : #62).                                                                                                                                                                                                            |

Proposées par cette conception, validées le 2026-12-16 (§ 10) :

| Réf.  | Décision                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-056 | **Zones de surface au cœur** : `ESurfaceZone` (dessus, dessous, flanc, profil, extrémité, motif) rejoint le cœur, car une pièce y associe ses matériaux sans dépendre de `/mesh`. `EMeshGroupKind` de `/mesh` devient un alias du même objet (mêmes valeurs, aucune rupture).                                                                                                                                    |
| D-057 | **Motifs = zones du maillage, relief visuel** : la bande d'un motif (largeur depuis le bord, sur une plage) est bordée par une isoligne de distance insérée comme les rangées de profil ; ses triangles forment le groupe `PATTERN`, avec des UV (abscisse le long de la plage, distance au bord) en mm. Le relief est rendu par carte de normales (aucun déplacement de géométrie). Extrusions seulement en v1. |
| D-058 | **Apparence résolue, pure et partagée** : `resolveMaterial` calcule les paramètres effectifs (teinte multipliée, finition → rugosité et vernis) ; `/three` et `ShapeCanvas` s'en servent tous les deux, pour un rendu 2D et 3D cohérent.                                                                                                                                                                         |
| D-059 | **Export PNG 2D par rastérisation de l'SVG** dans le navigateur (`/mui`), indépendant de la vue du canevas ; `IExportFormat.write` peut renvoyer une promesse, et les formats 3D du menu chargent `/mesh` à la demande (`import()`), sans l'ajouter au paquet de `/mui`.                                                                                                                                         |
| D-060 | **Tampon de pixels RGBA 8 bits** (`IPixelBuffer` : `Uint8ClampedArray`, largeur, hauteur), format d'`ImageData` et de `sharp` (`raw`) ; les algorithmes de `/texture` ne modifient jamais leur entrée.                                                                                                                                                                                                           |

## 1. Catégories

| Dossier             | Sous-chemin     | Contenu                                                                                                    | Éléments |
| ------------------- | --------------- | ---------------------------------------------------------------------------------------------------------- | -------- |
| `src/material/`     | principal       | Matériau, finition, zones, motif, apparence d'une pièce, catalogue, résolution                             | ~14      |
| `src/io-dxf/`       | principal       | Import / export DXF, options, avertissements                                                               | ~8       |
| `src/io-print/`     | principal       | Gabarit imprimable : papier, mise en page, pages SVG, page HTML                                            | ~8       |
| `src/texture/`      | `/texture`      | Tampon de pixels, recadrage, redimensionnement, raccord, éclairage, couleur, normales, rugosité, variantes | ~14      |
| `src/texture-node/` | `/texture-node` | Lecture, écriture, variantes sur disque (`sharp`)                                                          | ~5       |
| `src/three/`        | `/three`        | Ajouts : matériau physique, cache de textures, matériaux du document                                       | +4       |
| `src/react/`        | `/react`        | Ajout : `useMaterialCatalog`                                                                               | +2       |
| `src/react-konva/`  | `/react-konva`  | Ajout : remplissage des pièces par leur matériau                                                           | +1       |
| `src/react-three/`  | `/react-three`  | Ajout : matériaux du document dans `ShapeViewer`                                                           | 0        |
| `src/mui-material/` | `/mui`          | `MaterialPicker`, `MaterialPanel`                                                                          | ~4       |

Catégorie privée : `src/io-shared/` (`@internal`, `PURE`, `STRICT_COVERAGE`) : imbrication des
contours (`nestContours`, déplacé d'`io-svg`) et chaînage de segments en boucles fermées,
partagés par les imports SVG et DXF.

Ajouts aux catégories existantes : `document` (`materials`, `IPart.appearance`, problèmes de
matériau dans `validateDocument`), `command` (`SET_MATERIAL`, `REMOVE_MATERIAL`,
`SET_PART_APPEARANCE`), `schema`, `validate` et `errors` (codes), `mesh-build` (zones de motif),
`mesh-data` (`PATTERN`, alias de `ESurfaceZone`), `mui-theme` (section `material` de la locale,
libellés d'export), `mui-panels` (`ExportMenu`), `mui-editor` (`MaterialPanel` quand un
catalogue est fourni). `STRICT_COVERAGE` : `material`, `io-dxf`, `io-print`, `io-shared`,
`texture`.

## 2. Cœur : `material`

```ts
/** Finition : règle la rugosité et le vernis (clearcoat) du rendu. */
export const EMaterialFinish = { MATTE: "matte", SATIN: "satin", GLOSS: "gloss" } as const;

/** Zone de la surface d'une pièce (D-056) ; mêmes valeurs que les groupes du maillage. */
export const ESurfaceZone = {
  TOP: "top",
  BOTTOM: "bottom",
  SIDE: "side",
  PROFILE: "profile",
  CAP: "cap",
  PATTERN: "pattern",
} as const;

/** Cartes d'un matériau : URL ou data URL, résolues par l'application (aucun accès réseau ici). */
export interface IMaterialMaps {
  readonly color?: string;
  readonly normal?: string;
  readonly roughness?: string;
  readonly metalness?: string;
}

/** Teinte : couleur multipliée à la couleur de base, d'intensité 0 (aucune) à 1 (pleine). */
export interface IMaterialTint {
  readonly color: string;
  readonly intensity: number;
}

/** Matériau, indépendant du moteur de rendu. */
export interface IMaterial {
  readonly id: string;
  readonly name: string;
  readonly color: string; // couleur de base, CSS
  readonly maps: IMaterialMaps;
  readonly roughness: number; // 0..1
  readonly metalness: number; // 0..1
  readonly tint?: IMaterialTint;
  readonly finish: EMaterialFinish;
  readonly textureSize: number; // côté d'une répétition de texture, en mm (> 0)
  readonly textureRotation: number; // radians
  readonly metadata: Readonly<Record<string, unknown>>;
}

/** Crée un matériau ; valeurs par défaut : gris neutre, rugosité 0,6, mat, texture de 100 mm. */
export function createMaterial(options: ICreateMaterialOptions): IMaterial;
// @throws ShapeError INVALID_ARGUMENT : rugosité / métallicité hors de [0, 1], textureSize ≤ 0,
// intensité de teinte hors de [0, 1].

/** Zones qu'un motif peut couvrir : bande des faces le long du bord, ou flanc. */
export type PatternZone =
  typeof ESurfaceZone.TOP | typeof ESurfaceZone.BOTTOM | typeof ESurfaceZone.SIDE;

/** Motif répété le long d'une plage de bord (gravure, stries, guillochage, cannelures). */
export interface ISurfacePattern {
  readonly id: string;
  readonly edgeRanges?: readonly string[]; // plages nommées ; absent : tout le contour
  readonly zones: readonly PatternZone[];
  readonly width: number; // largeur de la bande sur les faces, depuis le bord (mm)
  readonly step: number; // période le long du bord (mm)
  readonly offset: number; // décalage du motif le long du bord (mm)
  readonly normalMap: string; // carte de normales d'une période (URL ou data URL)
  readonly strength: number; // intensité du relief (≥ 0)
  readonly materialId?: string; // absent : matériau de la zone recouverte
}

/** Apparence d'une pièce : matériau, remplacements par zone, motifs (D-048). */
export interface IPartAppearance {
  readonly materialId?: string;
  readonly zoneMaterials: Readonly<Partial<Record<ESurfaceZone, string>>>;
  readonly patterns: readonly ISurfacePattern[];
}

/** Matériau d'une zone : remplacement de la zone, sinon matériau de la pièce. */
export function partZoneMaterial(
  document: IShapeDocument,
  part: IPart,
  zone: ESurfaceZone,
): IMaterial | undefined;

/** Paramètres effectifs d'un matériau (D-058). */
export interface IResolvedMaterial {
  readonly color: string; // couleur de base teintée, `#rrggbb`
  readonly roughness: number;
  readonly metalness: number;
  readonly clearcoat: number;
  readonly clearcoatRoughness: number;
  readonly maps: IMaterialMaps;
  readonly textureSize: number;
  readonly textureRotation: number;
}
/** Teinte (multiplication en espace linéaire) et finition : MATTE rugosité ≥ 0,7 sans vernis ;
 * SATIN vernis 0,6, rugosité du vernis 0,35 ; GLOSS vernis 1, rugosité du vernis 0,05. */
export function resolveMaterial(material: IMaterial): IResolvedMaterial;

/** Résumé d'un matériau dans un catalogue (vignette facultative). */
export interface IMaterialSummary {
  readonly id: string;
  readonly name: string;
  readonly thumbnail?: string;
  readonly tags: readonly string[];
}
export interface IMaterialQuery {
  readonly text?: string; // recherche dans le nom et les étiquettes, sans casse ni accents
  readonly tags?: readonly string[];
  readonly offset?: number;
  readonly limit?: number;
}
export interface IMaterialPage {
  readonly items: readonly IMaterialSummary[];
  readonly total: number;
}
/** Catalogue : la bibliothèque n'impose aucune source de données. */
export interface IMaterialCatalog {
  list(query?: IMaterialQuery): Promise<IMaterialPage>;
  load(id: string): Promise<IMaterial>;
}
/** Catalogue en mémoire (démos, petites listes). @throws MATERIAL_NOT_FOUND au chargement. */
export function createMemoryCatalog(
  materials: readonly IMaterial[],
  options?: {
    thumbnails?: Readonly<Record<string, string>>;
    tags?: Readonly<Record<string, readonly string[]>>;
  },
): IMaterialCatalog;
```

Document et commandes :

```ts
export interface IShapeDocument {
  // ...
  readonly materials: readonly IMaterial[]; // défaut [] (relit les documents existants)
}
export interface IPart {
  // ...
  readonly appearance?: IPartAppearance; // absent : matériaux d'aperçu
}
// SET_MATERIAL { material, index? }   : ajoute ou remplace ; inverse REMOVE_MATERIAL ou l'ancien.
// REMOVE_MATERIAL { materialId }      : @throws MATERIAL_NOT_FOUND, MATERIAL_IN_USE (référencé
//                                       par une pièce ou un motif) ; inverse SET_MATERIAL.
// SET_PART_APPEARANCE { partId, appearance? } : inverse l'apparence précédente.
```

`validateDocument` signale, sans lever : `UNKNOWN_MATERIAL` (référence absente de
`materials`), `UNKNOWN_EDGE_RANGE` (plage d'un motif, code existant), `INVALID_PATTERN`
(largeur, période ou intensité invalides, motif sur un loft). Nouveaux codes d'erreur :
`MATERIAL_NOT_FOUND`, `MATERIAL_IN_USE`.

## 3. Cœur : formats

### 3.1 `io-dxf`

```ts
export const EDxfVersion = { R12: "R12", R2000: "R2000" } as const;

export interface IDxfExportOptions {
  readonly partIds?: readonly string[];
  readonly version?: EDxfVersion; // R12 par défaut
  readonly decimals?: number; // 6
  readonly tolerance?: number; // aplatissement des cubiques en R12 (0,01 mm)
  readonly layerName?: (part: IPart) => string; // nom de la pièce, nettoyé, par défaut
}
/** Contours et trous en mm, placements appliqués. Segments à origine d'arc (D-012) → ARC /
 * CIRCLE ; autres cubiques → POLYLINE aplatie (R12) ou SPLINE de degré 3 (R2000). */
export function exportDxf(document: IShapeDocument, options?: IDxfExportOptions): string;

export interface IDxfImportOptions extends IIdOptions {
  readonly tolerance?: number; // approximation des ellipses et splines (DEFAULT_ARC_TOLERANCE)
  readonly joinTolerance?: number; // chaînage des extrémités (0,01 mm)
  readonly unit?: ELengthUnit; // si `$INSUNITS` est absent ou sans unité (mm par défaut)
  readonly maxBytes?: number; // 5 Mo, comme l'import SVG
  readonly maxEntities?: number; // 10 000
}
export const EDxfImportWarningCode = {
  UNSUPPORTED_ENTITY: "unsupported-entity",
  BLOCK_IGNORED: "block-ignored",
  OPEN_CHAIN_IGNORED: "open-chain-ignored",
  ELLIPSE_APPROXIMATED: "ellipse-approximated",
  SPLINE_APPROXIMATED: "spline-approximated",
  UNKNOWN_UNIT: "unknown-unit",
} as const;
export interface IDxfImportWarning {
  readonly code: EDxfImportWarningCode;
  readonly message: string;
  readonly entity?: string; // type et handle de l'entité
}
export interface IDxfImportResult {
  readonly document: IShapeDocument;
  readonly warnings: readonly IDxfImportWarning[];
}
/** DXF ASCII : LINE, LWPOLYLINE et POLYLINE (renflements → arcs), ARC, CIRCLE, SPLINE (B-spline
 * décomposée en Bézier par insertion de nœuds, Böhm), ELLIPSE (approchée). Les segments sont
 * chaînés en boucles fermées, imbriquées en contours et trous ; une pièce par contour extérieur.
 * @throws ShapeError : fichier trop grand, trop d'entités, DXF binaire ou mal formé (INVALID_DXF). */
export function importDxf(text: string, options?: IDxfImportOptions): IDxfImportResult;
```

### 3.2 `io-print`

```ts
export const EPaperSize = { A4: "a4", A3: "a3", LETTER: "letter", LEGAL: "legal" } as const;
export const EPaperOrientation = {
  PORTRAIT: "portrait",
  LANDSCAPE: "landscape",
  AUTO: "auto",
} as const;
export interface IPaperDimensions {
  readonly width: number; // mm
  readonly height: number;
}

export interface IPrintTemplateOptions {
  readonly paper?: EPaperSize | IPaperDimensions; // A4
  readonly orientation?: EPaperOrientation; // AUTO : le moins de pages
  readonly margin?: number; // marge non imprimable, 10 mm
  readonly overlap?: number; // recouvrement entre pages voisines, 10 mm
  readonly calibrationSize?: number; // côté du carré de calibration, 50 mm
  readonly partIds?: readonly string[];
  readonly dimensions?: boolean; // cotes, oui par défaut
  readonly title?: string;
  readonly texts?: Partial<IPrintTemplateTexts>; // textes du gabarit (français par défaut)
}
export interface IPrintTemplateTexts {
  readonly calibration: string; // « Ce carré doit mesurer {size} mm. Imprimez à 100 %. »
  readonly page: string; // « Page {label} ({index} / {count}) »
  readonly assembly: string; // « Assemblez les pages en alignant les repères. »
}

export interface IPrintLayout {
  readonly paper: IPaperDimensions; // orienté
  readonly orientation: typeof EPaperOrientation.PORTRAIT | typeof EPaperOrientation.LANDSCAPE;
  readonly columns: number;
  readonly rows: number;
}
/** Mise en page seule, rapide (nombre de pages affiché par l'interface). */
export function layoutPrintTemplate(
  document: IShapeDocument,
  options?: IPrintTemplateOptions,
): IPrintLayout;

export interface IPrintPage {
  readonly row: number;
  readonly column: number;
  readonly label: string; // « A1 », « B2 »…
  readonly svg: string; // page entière, width / height en mm
}
export interface IPrintTemplate extends IPrintLayout {
  readonly pages: readonly IPrintPage[];
  readonly html: string; // `@page { size: …mm …mm; margin: 0 }`, une page SVG par feuille
}
/** Gabarit 1:1 : pièces tracées à l'échelle, carré de calibration sur la première page,
 * traits de coupe et repères d'assemblage (croix et libellés des pages voisines) sur chaque page.
 * @throws ShapeError INVALID_ARGUMENT : papier trop petit pour la marge, recouvrement ≥ zone utile. */
export function exportPrintTemplate(
  document: IShapeDocument,
  options?: IPrintTemplateOptions,
): IPrintTemplate;
```

## 4. `/texture` et `/texture-node`

```ts
// /texture (pur)
export interface IPixelBuffer {
  readonly data: Uint8ClampedArray; // RGBA, 4 octets par pixel, lignes de haut en bas
  readonly width: number;
  readonly height: number;
}
export interface IPixelRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export function createPixelBuffer(
  width: number,
  height: number,
  fill?: readonly [number, number, number, number],
): IPixelBuffer;
export function cropPixels(image: IPixelBuffer, rect: IPixelRect): IPixelBuffer;
/** Réduction par moyenne de zone (pas de crénelage), agrandissement bilinéaire. */
export function resizePixels(image: IPixelBuffer, width: number, height: number): IPixelBuffer;
/** Raccord sans couture : décalage d'une demi-tuile puis fondu des coutures sur `blend` (fraction
 * de la taille, 0,25), pondéré par la distance au bord (méthode « offset and cross-fade »). */
export function makeSeamless(image: IPixelBuffer, options?: { blend?: number }): IPixelBuffer;
/** Égalisation de l'éclairage : division par un flou gaussien large (trois flous de boîte,
 * Wells 1986), puis remise à la luminance moyenne. */
export function equalizeLighting(image: IPixelBuffer, options?: { radius?: number }): IPixelBuffer;
export interface IColorAdjustment {
  readonly brightness?: number; // -1..1
  readonly contrast?: number; // -1..1
  readonly saturation?: number; // -1..1
  readonly gamma?: number; // > 0
}
export function adjustColor(image: IPixelBuffer, adjustment: IColorAdjustment): IPixelBuffer;
/** Carte de normales depuis la luminance prise pour une hauteur (filtre de Sobel, convention
 * OpenGL, y vers le haut ; `invertY` pour DirectX). */
export function normalMapFromImage(
  image: IPixelBuffer,
  options?: { strength?: number; invertY?: boolean },
): IPixelBuffer;
/** Carte de rugosité : luminance inversée et contraste local, ramenés dans [min, max]. */
export function roughnessMapFromImage(
  image: IPixelBuffer,
  options?: { min?: number; max?: number; invert?: boolean },
): IPixelBuffer;
/** Variantes de résolution (chaque côté ≤ size, proportions gardées). */
export function createVariants(
  image: IPixelBuffer,
  sizes: readonly number[],
): readonly { size: number; image: IPixelBuffer }[];
/** Miniature carrée recadrée au centre. */
export function createThumbnail(image: IPixelBuffer, size: number): IPixelBuffer;
// @throws ShapeError INVALID_ARGUMENT : dimensions nulles ou non entières, tampon de taille incohérente,
// rectangle hors de l'image, paramètres hors bornes.

// /texture-node (sharp)
export const EImageFormat = { PNG: "png", WEBP: "webp" } as const;
export function readImage(
  input: string | Uint8Array,
  options?: { maxPixels?: number },
): Promise<IPixelBuffer>;
export function writeImage(
  image: IPixelBuffer,
  options: { format: EImageFormat; quality?: number; lossless?: boolean },
): Promise<Uint8Array>;
export function writeImageFile(
  image: IPixelBuffer,
  path: string,
  options?: { quality?: number; lossless?: boolean },
): Promise<void>; // format d'après l'extension
export function writeImageVariants(
  image: IPixelBuffer,
  options: {
    directory: string;
    name: string;
    sizes: readonly number[];
    format: EImageFormat;
    quality?: number;
  },
): Promise<readonly { size: number; path: string; bytes: number }[]>;
```

## 5. `/three` et `/react-three`

```ts
export interface ITextureCache {
  load(url: string): Texture; // une seule texture par URL
  dispose(): void;
}
export function createTextureCache(loader?: TextureLoader): ITextureCache;

/** `MeshPhysicalMaterial` d'un matériau résolu (vernis = clearcoat) ; textures répétées tous les
 * `textureSize` mm (les UV du maillage sont en mm), tournées de `textureRotation`. */
export function toThreeMaterial(
  material: IMaterial,
  options?: { textures?: ITextureCache },
): MeshPhysicalMaterial;

/** Matériaux du document, à passer à `createDocumentObject({ materialFor })` : matériau de la zone,
 * sinon matériau d'aperçu ; groupe PATTERN : matériau recouvert + carte de normales du motif. */
export function createDocumentMaterials(
  document: IShapeDocument,
  options?: { textures?: ITextureCache; previewColors?: Partial<IPreviewColors> },
): { materialFor(group: IMeshGroup, partId: string): Material; dispose(): void };
```

`ShapeViewer` : nouvelle prop `materials` (`"document"` par défaut, `"preview"` pour les
couleurs neutres) et `textures` (cache fourni par l'application, sinon créé et libéré par la
visionneuse). `createPreviewMaterials` et `materialFor` restent (D-044).

## 6. `/react` et `/react-konva`

```ts
// /react
export interface IMaterialCatalogState {
  readonly items: readonly IMaterialSummary[];
  readonly total: number;
  readonly loading: boolean;
  readonly error: unknown;
  reload(): void;
}
/** Interroge un catalogue (requête anti-rebond, réponses obsolètes ignorées). */
export function useMaterialCatalog(
  catalog: IMaterialCatalog,
  query?: IMaterialQuery,
): IMaterialCatalogState;

// /react-konva
export interface IPartFill {
  readonly color: string; // couleur résolue
  readonly image?: HTMLImageElement; // carte de couleur chargée
  readonly textureSize: number; // mm
  readonly textureRotation: number;
}
// IPartRenderProps gagne `fill?: IPartFill` ; ShapeCanvas gagne `materials?: boolean` (oui par
// défaut) : le rendu par défaut remplit la pièce de la couleur du matériau de sa face haute, ou de
// sa texture à l'échelle du mm ; sans matériau, `theme.colors.partFill`. Les motifs ne sont pas
// dessinés en 2D. SectionView remplit la coupe de la couleur du matériau.
```

## 7. `/mui`

- **`MaterialPicker`** (`mui-material`) : grille de vignettes du catalogue (rôle `listbox`,
  navigation aux flèches), recherche, filtre par étiquette, pagination ; `value` (id),
  `onChange(material: IMaterial)`.
- **`MaterialPanel`** (`mui-material`) : pour la pièce sélectionnée, choix de la zone (toute
  la pièce ou une zone), du matériau (`MaterialPicker`, copie dans le document par
  `SET_MATERIAL`), de la teinte (couleur, intensité) et de la finition, et liste des motifs
  (plages, zones, largeur, période, intensité). La teinte et la finition appartiennent au
  matériau : les modifier change toutes les pièces qui l'utilisent ; « Dupliquer pour cette
  pièce » crée une copie propre à la pièce.
- **`ShapeEditor`** : prop `catalog?: IMaterialCatalog` ; `MaterialPanel` s'ajoute aux panneaux
  quand elle est fournie.
- **`ExportMenu`** : `IExportFormat.write` peut renvoyer `Promise<string | Blob>` ;
  `defaultExportFormats(locale, options?)` propose SVG, JSON, DXF, PNG, gabarit imprimable
  (HTML), STL et GLB. `options` : `png` (largeur, densité, fond), `print`
  (`IPrintTemplateOptions`), `dxf` (`IDxfExportOptions`), `mesh` (`IMeshOptions`). PNG :
  rastérisation de `exportSvg` sur un canevas (D-059) ; STL et GLB : `import("@etiennea20/adr-shape/mesh")`
  au moment de l'export.
- Locale : section `material` (FR / EN), libellés des nouveaux formats et textes du gabarit.

## 8. Documentation, tests et budgets

- Guides : « Matériaux et catalogue », « Textures (navigateur et Node) », « Import / export
  DXF » (avec la vérification LibreCAD consignée), « Gabarit imprimable ». Pages de
  composants : `MaterialPicker`, `MaterialPanel`. Démos : plaque en bois teinté avec motif de
  stries le long d'un bord, catalogue de textures CC0.
- Propriétés (fast-check) :
  - DXF exporté puis importé → même document à la tolérance près (§ 13) ;
  - texture raccordée continue sur ses bords opposés (§ 13) ;
  - normales unitaires, hauteur constante → (0, 0, 1) ; redimensionnement qui conserve la
    couleur moyenne ;
  - gabarit : tout point des pièces est dans la zone utile d'au moins une page, carré de
    calibration exact en mm ;
  - commandes de matériau puis annulation → document identique ;
  - maillage avec motifs toujours étanche, groupe `PATTERN` limité à la bande demandée.
- Benchmarks (code construit) : `makeSeamless`, `equalizeLighting`, `normalMapFromImage` sur
  1024 × 1024 < 100 ms chacun ; `importDxf` de 5 000 entités < 100 ms.
- e2e : `MaterialPicker` au clavier, rendu 3D avec texture (pixels non uniformes), PNG à la
  taille demandée, gabarit imprimé en PDF par `page.pdf()` (nombre de pages, format A4), DXF
  téléchargé puis relu, axe sur les nouvelles démos.
- Budgets (minifié + gzip) : cœur sans formats 30 → **32 kB** ; DXF ≈ 22 kB et gabarit ≈ 24 kB
  (dépendances du cœur comprises, mesurés comme le format SVG) ; point d'entrée entier 40 →
  **55 kB** ; `/texture` 10 kB ; `/three` 10 kB ; `/mui` 15 → **20 kB**.

## 9. Dépendances

Liste validée (D-006), installée dans cette phase :

| Paquet  | Version | Rôle                                                                                                                                                  |
| ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sharp` | ^0.34   | peer optionnelle (`/texture-node`) + dev ; binaires `@img/*` fournis par des dépendances optionnelles, script d'installation réglé dans `allowBuilds` |

Rien de nouveau dans `apps/docs` (`/texture-node` est hors de la portée des démos). Outil hors
du dépôt pour D-053 : `ezdxf` (Python), installé sur le poste dans un environnement virtuel du
dossier temporaire, avec ton accord au moment de la vérification.

## 10. Questions

1. Zones de surface au cœur et alias `EMeshGroupKind` (D-056) ?
2. Motifs comme zones du maillage à relief visuel, extrusions seulement en v1 (D-057) ?
3. Apparence résolue partagée par la 2D et la 3D (D-058), avec les valeurs de finition du § 2 ?
4. PNG par rastérisation de l'SVG, `write` asynchrone et formats 3D chargés à la demande
   (D-059) ?
5. Noms : `IPart.appearance`, `createMaterial` au cœur et `toThreeMaterial` dans `/three` (la
   spécification nommait `createMaterial(material, loaders)` côté three.js ; le préfixe `to`
   suit `toBufferGeometry`) ?
6. Teinte et finition portées par le matériau (partagé entre pièces), avec « Dupliquer pour
   cette pièce » dans `MaterialPanel` ?
7. Budgets du § 8 (cœur 32 kB, point d'entrée entier 55 kB, `/mui` 20 kB) ?

Réponses (2026-12-16) : oui aux sept questions.

## 11. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

| Dossier             | Exports | Contenu                                                                                                                     |
| ------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `src/material/`     | 20      | matériau, motif et leurs options de création, apparence, zones, catalogue, résolution                                       |
| `src/io-dxf/`       | 8       | options, version, avertissements, `exportDxf`, `importDxf`                                                                  |
| `src/io-print/`     | 10      | papier, orientation, mise en page, pages, options, textes, `exportPrintTemplate`                                            |
| `src/texture/`      | 15      | tampon, rectangle, recadrage, redimensionnement, raccord, éclairage, couleur, cartes, tailles                               |
| `src/texture-node/` | 10      | format, lecture, écriture en mémoire, en fichier, en variantes, et leurs options                                            |
| `src/three/`        | +6      | `toThreeMaterial`, `ITextureCache`, `ITextureLoader`, `createTextureCache`, `createDocumentMaterials`, `IDocumentMaterials` |
| `src/react/`        | +2      | `useMaterialCatalog`, `IMaterialCatalogState`                                                                               |
| `src/react-konva/`  | +1      | `IPartFill`                                                                                                                 |
| `src/mui-material/` | 4       | `MaterialPicker`, `MaterialPanel` et leurs props                                                                            |
| `src/mui-panels/`   | +2      | `IPngExportOptions`, `IDefaultExportOptions`                                                                                |

Ajouts hors proposition : `ICreateMaterialOptions`, `createSurfacePattern` et
`ICreateSurfacePatternOptions` (contrôle des valeurs d'un motif, comme `createMaterial`),
`IMemoryCatalogOptions`, `IImageVariant`, `IRoughnessOptions`, `IReadImageOptions`,
`IWriteImageOptions`, `IWriteImageFileOptions`, `IWriteImageVariantsOptions` et
`IWrittenImageVariant` (types nommés au lieu de types en ligne). `partZoneMaterial` est rangé
dans `document` (il lit le document) et non dans `material`. Catégories privées : `io-shared` gagne aussi le chaînage des tracés et la soudure des ancres
(`chainPaths`, `appendAnchors`), et `texture` a son dossier `texel` (lecture contrôlée d'un
octet ou d'un réel d'un tampon, à la place des assertions non nulles dans les filtres).

### Matériaux

- Couleurs : `#rgb` ou `#rrggbb` uniquement (et non toute couleur CSS) ; le cœur n'a pas de
  lecteur de couleurs CSS, et `resolveMaterial` doit calculer la teinte.
- `IMaterialSummary.color` : couleur de repli de la vignette, affichée sans `thumbnail`.
- `validateDocument` signale `UNKNOWN_MATERIAL`, `UNKNOWN_EDGE_RANGE` et `INVALID_PATTERN` en
  **avertissements** (le document reste utilisable : zone en aperçu neutre, motif ignoré).
  `INVALID_PATTERN` ne couvre que le motif sur une pièce sans plaque : largeur, période et
  intensité sont contrôlées à la création (`createSurfacePattern`) et par le schéma.

### Maillage des motifs

- `IMeshGroup` gagne `patternId` (motif d'un groupe `PATTERN`) et `coveredZone` (zone
  recouverte : `TOP`, `BOTTOM` ou `SIDE`), pour retrouver le matériau sous le motif.
  `IPreviewColors` gagne `pattern`.
- Le premier motif qui recouvre un triangle l'emporte ; les zones profilées par un traitement
  de bord ne sont pas recouvertes.
- Seule une plaque **déclarée** reçoit ses motifs : le volume par défaut d'une pièce sans
  volume les ignore, comme `validateDocument`.
- Performance : le champ de distance au bord indexe ses segments dans une grille
  (`segment-grid`, privé) ; `appendAnchors` (`io-shared`) complète la suite en place, la
  copie rendait l'import DXF quadratique.

### Formats

- DXF : les segments à origine d'arc sont écrits en **renflements** de polyligne (arcs
  exacts) plutôt qu'en entités `ARC` : un contour reste une seule entité fermée, ce que
  demandent les logiciels de découpe. En R2000, un tracé à cubiques est écrit en polylignes et
  splines mises bout à bout.
- Gabarit : au plus 400 pages (`INVALID_ARGUMENT` au-delà) ; une bande en bas de chaque page
  porte son libellé (« B2 (5 / 6) »), hors de la zone de dessin.
- Benchmarks : celui des trois filtres de texture est dans `make-seamless.bench.ts` ;
  `importDxf` en a deux (5 000 entités sur 10 calques, contour unique de 5 000 `LINE`, qui
  mesure le chaînage).
- Budgets : le format SVG passe de 23 à **24 kB** (il embarque le cœur, qui a grossi des
  matériaux). Mesures : cœur 31,2 / 32 kB, SVG 23,4 / 24 kB, DXF 21,8 / 22 kB, gabarit
  18 / 24 kB, point d'entrée entier 50,3 / 55 kB, `/texture` 3,1 / 10 kB, `/three`
  1,9 / 10 kB, `/mui` 18,9 / 20 kB. `/texture-node` n'a pas de budget (Node seulement).

### `/three` et `/react-three`

- `ITextureCache.load` renvoie une texture **propre à l'appelant** qui partage l'image du
  cache (et non la même texture pour tous) : chaque matériau règle sa répétition, sa rotation
  et son espace colorimétrique ; une texture clonée avant le chargement de l'image n'était
  jamais envoyée au GPU. `toThreeMaterial` la libère avec le matériau.
- `createTextureCache(loader)` accepte un `ITextureLoader` (`load(url, onLoad)`), plus large
  que `TextureLoader` : tests sous Node, chargeurs de l'application.
- `createDocumentMaterials` renvoie le type nommé `IDocumentMaterials`.

### Composants

- `ShapeCanvas` : `show.materials` (oui par défaut) au lieu d'une prop `materials`, comme les
  autres éléments masquables. Une carte de couleur est multipliée par la couleur du matériau
  (opération `multiply`), comme en 3D.
- `SectionView` gagne `material` : sa couleur (teinte comprise) remplit la coupe.
- `useMaterialCatalog(catalog, query, { debounceMs })` : troisième argument d'options
  (250 ms par défaut) ; `error` est une `Error` (les rejets non `Error` sont enveloppés).
- `ExportMenu` : pendant un export asynchrone, le bouton est désactivé (`aria-busy`) ; le
  début, le fichier produit et l'erreur éventuelle sont annoncés (`export.busy`, `done`,
  `error` de la locale).
- `MaterialPanel` règle et retire les motifs existants, sans les créer : un motif demande une
  carte de normales, fournie par l'application.
- `ValidationPanel` : chaque problème est désormais dans un élément de liste (défaut
  d'accessibilité relevé par l'audit axe des nouvelles démos).
