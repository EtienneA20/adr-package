# Proposition d'API : phase 1 (cœur géométrique)

Statut : **validée** (PR de la phase 1 fusionnée le 2026-12-14). Les écarts entre cette proposition et le code sont listés au § 16 ; l'inventaire exact
des exports est `SKILLS.md`. Les TSDoc ci-dessous sont résumés : le code a le TSDoc complet
exigé par le `CLAUDE.md` racine (`@param`, `@returns`, `@throws`, `@example`,
`@since 0.1.0`).

> Noms revus en phase 7 : certains éléments cités ici ont été renommés ou retirés
> ([`phase-7.md`](phase-7.md), § 3). `SKILLS.md` fait foi.

Tout est exporté par le point d'entrée principal `@etiennea20/adr-shape` (pur, sans
peerDependency). Toutes les longueurs sont en **millimètres**, tous les angles en **radians**
(sens trigonométrique, repère y vers le haut).

## 0. Décisions de cette proposition

| Réf.  | Décision                                                                                           |
| ----- | -------------------------------------------------------------------------------------------------- |
| D-011 | Positions sur un tracé : `{ anchorId, t }` (id d'ancre stable + paramètre sur le segment sortant). |
| D-012 | Segments : Bézier cubiques seules, avec métadonnée d'arc d'origine (`IArcOrigin`) sur le segment.  |
| D-013 | Phase 1 livrée en une seule PR (plusieurs commits, limite de lint-staged).                         |
| D-014 | Proposition d'API relue dans ce fichier, conservé ensuite comme trace de conception.               |

Choix par défaut (à contester en commentaire si besoin) :

- Objets simples en lecture seule (`readonly`), **sans** `Object.freeze` (coût à chaque
  création) ; aucune fonction ne modifie ses entrées, les parties inchangées sont partagées.
- Poignées **relatives** à leur ancre ; une droite = poignées nulles.
- Identifiants d'ancre : chaîne libre, unique dans un contour. Les fonctions qui créent des
  ancres acceptent `createId?: () => string` ; par défaut `globalThis.crypto.randomUUID()`
  (Node ≥ 19, navigateurs, Web Workers). Les tests injectent un compteur déterministe.
- Contrôle des paramètres : chaque fonction publique vérifie ses **paramètres** (tolérance
  > 0, `t` dans [0, 1], ancre existante) et lève une `ShapeError`. Elle ne vérifie pas chaque
  > coordonnée : les valeurs non finies sont signalées par la validation (§ 9).
- Algorithmes de référence cités dans le code (et ici) ; pas de dépendance ajoutée.

## 1. Nouvelles catégories (écart au `CLAUDE.md` du package)

Le découpage prévu dépasse la quinzaine d'éléments dans `vector` et `path`. Proposition :

| Dossier          | Contenu                                                                   | Éléments |
| ---------------- | ------------------------------------------------------------------------- | -------- |
| `src/errors/`    | `ShapeError`, `EShapeErrorCode` (**nouvelle**)                            | 2        |
| `src/units/`     | Unités, conversions, angles, tolérances                                   | 12       |
| `src/vector/`    | `IVec2` et opérations                                                     | 15       |
| `src/transform/` | Matrices affines 2D (**nouvelle**, issue de `vector`)                     | 11       |
| `src/bezier/`    | Segment cubique isolé : évaluation, découpe, aplatissement (**nouvelle**) | 10       |
| `src/path/`      | Ancres, tracés, contours, positions, points nommés, plages, création      | 15       |
| `src/measure/`   | Longueurs, boîtes, aires, centroïde, orientation, distances, angles       | 13       |
| `src/validate/`  | Problèmes localisés                                                       | 5        |
| `src/edit/`      | Opérations d'édition pures                                                | 14       |
| `src/offset/`    | Décalage de contour (**nouvelle**)                                        | 4        |
| `src/fit/`       | Simplification et ajustement d'une polyligne en Bézier (**nouvelle**)     | 3        |

`src/snap/` reste en phase 3 (aimantation, utile seulement avec l'éditeur).

## 2. `errors`

```ts
/** Codes stables des erreurs levées par adr-shape (à traduire par l'application). */
export const EShapeErrorCode = {
  INVALID_ARGUMENT: "invalid-argument", // tolérance ≤ 0, dimension ≤ 0, valeur non finie…
  INVALID_PARAMETER: "invalid-parameter", // t hors de [0, 1]
  ANCHOR_NOT_FOUND: "anchor-not-found",
  INVALID_PATH: "invalid-path", // trop peu d'ancres pour l'opération, tracé ouvert attendu fermé…
  SINGULAR_MATRIX: "singular-matrix",
} as const;
export type EShapeErrorCode = (typeof EShapeErrorCode)[keyof typeof EShapeErrorCode];

/** Erreur d'adr-shape : message en français, `code` stable, `details` facultatifs. */
export class ShapeError extends Error {
  readonly code: EShapeErrorCode;
  readonly details?: Readonly<Record<string, unknown>>;
  constructor(code: EShapeErrorCode, message: string, details?: Record<string, unknown>);
}
```

## 3. `units`

```ts
export const ELengthUnit = {
  MILLIMETER: "mm",
  CENTIMETER: "cm",
  METER: "m",
  INCH: "in",
  POINT: "pt", // 1/72 pouce
  PIXEL: "px", // dépend de `dpi`
} as const;
export type ELengthUnit = (typeof ELengthUnit)[keyof typeof ELengthUnit];

/** Résolution CSS de référence : 96 px par pouce. */
export const DEFAULT_DPI = 96;

/** Égalité de coordonnées (mm) : 1e-9. Sous ce seuil, deux points sont confondus. */
export const EPSILON = 1e-9;
/** Précision des calculs itératifs (longueur, point le plus proche) : 1e-4 mm. */
export const DEFAULT_PRECISION = 1e-4;
/** Écart maximal entre une courbe et son aplatissement : 0,01 mm. */
export const DEFAULT_FLATTEN_TOLERANCE = 0.01;
/** Longueur de segment sous laquelle la validation avertit : 0,01 mm. */
export const DEFAULT_MIN_SEGMENT_LENGTH = 0.01;

export interface IUnitOptions {
  /** Résolution pour `px` (défaut `DEFAULT_DPI`). */
  readonly dpi?: number;
}

/** Convertit une longueur d'une unité vers une autre. @throws dpi ≤ 0 ou valeur non finie. */
export function convertLength(
  value: number,
  from: ELengthUnit,
  to: ELengthUnit,
  options?: IUnitOptions,
): number;
/** Raccourci : vers les millimètres (frontières d'import). */
export function toMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
/** Raccourci : depuis les millimètres (frontières d'affichage et d'export). */
export function fromMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
export function degreesToRadians(degrees: number): number;
export function radiansToDegrees(radians: number): number;
/** Égalité à `epsilon` près (défaut `EPSILON`). */
export function nearlyEqual(a: number, b: number, epsilon?: number): boolean;
```

## 4. `vector`

```ts
export interface IVec2 {
  readonly x: number;
  readonly y: number;
}

export function vec2(x: number, y: number): IVec2;
export function vec2Add(a: IVec2, b: IVec2): IVec2;
export function vec2Sub(a: IVec2, b: IVec2): IVec2;
export function vec2Scale(v: IVec2, factor: number): IVec2;
export function vec2Dot(a: IVec2, b: IVec2): number;
/** Produit vectoriel 2D (composante z) : > 0 si `b` est à gauche de `a`. */
export function vec2Cross(a: IVec2, b: IVec2): number;
export function vec2Length(v: IVec2): number;
export function vec2Distance(a: IVec2, b: IVec2): number;
/** Vecteur unitaire ; `{0, 0}` pour un vecteur de longueur < EPSILON (jamais NaN). */
export function vec2Normalize(v: IVec2): IVec2;
export function vec2Lerp(a: IVec2, b: IVec2, t: number): IVec2;
/** Perpendiculaire à gauche (rotation de +90°). */
export function vec2Perp(v: IVec2): IVec2;
export function vec2Rotate(v: IVec2, angle: number, origin?: IVec2): IVec2;
/** Angle polaire dans ]-π, π]. */
export function vec2Angle(v: IVec2): number;
export function vec2Equals(a: IVec2, b: IVec2, epsilon?: number): boolean;
```

## 5. `transform`

```ts
/** Matrice affine 2D, convention SVG : x' = a·x + c·y + e, y' = b·x + d·y + f. */
export interface IMatrix2D {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}

/** Droite (axe de symétrie) : un point et une direction non nulle. */
export interface ILine {
  readonly point: IVec2;
  readonly direction: IVec2;
}

export const IDENTITY_MATRIX: IMatrix2D;
export function translationMatrix(dx: number, dy: number): IMatrix2D;
export function rotationMatrix(angle: number, origin?: IVec2): IMatrix2D;
export function scalingMatrix(sx: number, sy: number, origin?: IVec2): IMatrix2D;
/** @throws direction nulle. */
export function mirrorMatrix(axis: ILine): IMatrix2D;
/** `multiplyMatrices(m1, m2)` applique m2 puis m1. */
export function multiplyMatrices(m1: IMatrix2D, m2: IMatrix2D): IMatrix2D;
/** @throws SINGULAR_MATRIX si le déterminant est nul. */
export function invertMatrix(matrix: IMatrix2D): IMatrix2D;
export function applyToPoint(matrix: IMatrix2D, point: IVec2): IVec2;
/** Sans translation : pour les poignées (relatives). */
export function applyToVector(matrix: IMatrix2D, vector: IVec2): IVec2;
/** Vrai si la matrice inverse l'orientation (déterminant < 0). */
export function isMirroring(matrix: IMatrix2D): boolean;
```

## 6. `bezier`

Segment isolé, en coordonnées absolues. Les tracés (§ 7) en dérivent leurs segments.

```ts
export interface ICubicBezier {
  readonly p0: IVec2; // départ
  readonly p1: IVec2; // poignée de départ (absolue)
  readonly p2: IVec2; // poignée d'arrivée (absolue)
  readonly p3: IVec2; // arrivée
}

export interface ICurveSample {
  readonly point: IVec2;
  /** Tangente unitaire (direction de parcours). */
  readonly tangent: IVec2;
  /** Normale unitaire à gauche de la tangente. */
  readonly normal: IVec2;
  /** Courbure signée (1/mm) : > 0 si la courbe tourne à gauche. */
  readonly curvature: number;
}

/** @throws INVALID_PARAMETER si t ∉ [0, 1]. */
export function bezierPoint(curve: ICubicBezier, t: number): IVec2;
export function bezierDerivative(curve: ICubicBezier, t: number): IVec2;
/** Point, tangente, normale et courbure. Aux points singuliers (poignée nulle), la tangente
 * est prise à la limite (dérivée seconde, puis corde). */
export function bezierSample(curve: ICubicBezier, t: number): ICurveSample;
/** Découpe de Casteljau en deux cubiques. */
export function splitBezier(curve: ICubicBezier, t: number): readonly [ICubicBezier, ICubicBezier];
/** Portion [t0, t1] du segment. */
export function bezierSlice(curve: ICubicBezier, t0: number, t1: number): ICubicBezier;
/** Vrai si les poignées sont alignées sur la corde (segment droit), à `epsilon` près. */
export function isBezierLinear(curve: ICubicBezier, epsilon?: number): boolean;

export interface IFlattenOptions {
  /** Écart maximal courbe / polyligne (défaut `DEFAULT_FLATTEN_TOLERANCE`). */
  readonly tolerance?: number;
}

/** Points de la polyligne (premier et dernier inclus) avec leur paramètre t. */
export interface IFlattenedBezier {
  readonly points: readonly IVec2[];
  readonly params: readonly number[];
}

/** Aplatit un segment. Nombre de points garanti par la borne de Wang ; un segment droit
 * donne 2 points. @throws tolérance ≤ 0. */
export function flattenBezier(curve: ICubicBezier, options?: IFlattenOptions): IFlattenedBezier;
```

Références : de Casteljau (découpe) ; formule de Wang (G. Wang, 1984, borne du nombre de
subdivisions : déterministe, sans récursion, écart garanti ; l'aplatissement de R. Levien,
2019, plus économe, reste une optimisation possible mesurée par les benchmarks).

## 7. `path`

```ts
export const EAnchorKind = {
  CORNER: "corner", // poignées indépendantes
  SMOOTH: "smooth", // alignées, longueurs libres
  SYMMETRIC: "symmetric", // alignées, même longueur
  SHARP: "sharp", // sans poignées
} as const;
export type EAnchorKind = (typeof EAnchorKind)[keyof typeof EAnchorKind];

/**
 * Origine circulaire du segment **sortant** d'une ancre, posée par `createCirclePath` et
 * `createArcPath`. Sert à l'export (DXF ARC / CIRCLE, SVG `A`) sans détection heuristique.
 * Toute modification d'une ancre ou d'une poignée du segment la supprime (D-012).
 */
export interface IArcOrigin {
  readonly center: IVec2;
  readonly radius: number;
  readonly startAngle: number;
  /** Balayage signé : > 0 dans le sens trigonométrique. */
  readonly sweepAngle: number;
}

export interface IAnchor {
  readonly id: string;
  readonly position: IVec2;
  /** Poignée entrante, relative à `position`. */
  readonly handleIn: IVec2;
  /** Poignée sortante, relative à `position`. */
  readonly handleOut: IVec2;
  readonly kind: EAnchorKind;
  /** Origine circulaire du segment sortant, si l'ancre en commence un. */
  readonly arc?: IArcOrigin;
}

export interface IPath {
  readonly anchors: readonly IAnchor[];
  /** Fermé : un segment relie la dernière ancre à la première. */
  readonly closed: boolean;
}

/** Contour extérieur fermé et trous (contours intérieurs fermés). */
export interface IContour {
  readonly outer: IPath;
  readonly holes: readonly IPath[];
}

/** Position sur un tracé : segment sortant de l'ancre `anchorId`, paramètre t ∈ [0, 1]. */
export interface IPathLocation {
  readonly anchorId: string;
  readonly t: number;
}

/** Repère nommé attaché au tracé (jonction, début de bord…). */
export interface INamedPoint {
  readonly name: string;
  readonly location: IPathLocation;
}

/** Portion de contour entre deux positions, dans le sens de parcours (peut passer par la
 * fermeture d'un tracé fermé). Les deux positions sont sur le même tracé. */
export interface IEdgeRange {
  readonly name: string;
  readonly start: IPathLocation;
  readonly end: IPathLocation;
}

export interface IIdOptions {
  /** Générateur d'identifiants (défaut : `crypto.randomUUID()`). */
  readonly createId?: () => string;
}

export interface IArcPathOptions extends IIdOptions {
  /** Écart maximal entre la cubique et l'arc exact (défaut `DEFAULT_PRECISION`). Fixe le
   * nombre de segments (au moins 4 pour un cercle). */
  readonly tolerance?: number;
}

export function createAnchor(
  position: IVec2,
  options?: IIdOptions & Partial<Omit<IAnchor, "id" | "position">>,
): IAnchor;
/** @throws INVALID_ARGUMENT si deux ancres ont le même id. */
export function createPath(anchors: readonly IAnchor[], closed: boolean): IPath;
/** Polygone (ancres SHARP) ; `closed` par défaut vrai. */
export function createPolylinePath(
  points: readonly IVec2[],
  options?: IIdOptions & { readonly closed?: boolean },
): IPath;
/** Rectangle aligné sur les axes, coins arrondis facultatifs (arcs avec `IArcOrigin`). */
export function createRectanglePath(
  origin: IVec2,
  width: number,
  height: number,
  options?: IArcPathOptions & { readonly cornerRadius?: number },
): IPath;
/** Cercle fermé, sens trigonométrique, segments porteurs d'`IArcOrigin`. @throws rayon ≤ 0. */
export function createCirclePath(center: IVec2, radius: number, options?: IArcPathOptions): IPath;
/** Arc ouvert. @throws rayon ≤ 0 ou balayage nul. */
export function createArcPath(
  center: IVec2,
  radius: number,
  startAngle: number,
  sweepAngle: number,
  options?: IArcPathOptions,
): IPath;
/** @throws INVALID_PATH si un tracé est ouvert ; INVALID_ARGUMENT si un id est dupliqué. */
export function createContour(outer: IPath, holes?: readonly IPath[]): IContour;

/** Nombre de segments (n - 1 ouvert, n fermé). */
export function segmentCount(path: IPath): number;
/** Segment sortant de l'ancre `anchorId`. @throws ANCHOR_NOT_FOUND ou dernière ancre d'un
 * tracé ouvert. */
export function pathSegment(path: IPath, anchorId: string): ICubicBezier;
/** Tous les segments, dans l'ordre. */
export function pathSegments(path: IPath): readonly ICubicBezier[];
/** Point, tangente, normale, courbure à une position. @throws ANCHOR_NOT_FOUND, INVALID_PARAMETER. */
export function samplePath(path: IPath, location: IPathLocation): ICurveSample;
/** Tracé qui contient l'ancre dans un contour (extérieur ou trou), ou `undefined`. */
export function findPathOfAnchor(contour: IContour, anchorId: string): IPath | undefined;
/** Aplatit un tracé ; chaque point porte sa position (pour localiser un problème). */
export function flattenPath(path: IPath, options?: IFlattenOptions): IFlattenedPath;

export interface IFlattenedPath {
  readonly points: readonly IVec2[];
  readonly locations: readonly IPathLocation[];
  readonly closed: boolean;
}
```

Aplatissement mis en cache par segment (`WeakMap` sur les objets ancre, donc partagé tant
que les ancres sont réutilisées : un glisser ne recalcule que les deux segments touchés).

## 8. `measure`

```ts
export interface IBounds {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export const EOrientation = {
  COUNTERCLOCKWISE: "counterclockwise",
  CLOCKWISE: "clockwise",
  DEGENERATE: "degenerate", // aire nulle à EPSILON près
} as const;
export type EOrientation = (typeof EOrientation)[keyof typeof EOrientation];

export interface IPrecisionOptions {
  /** Précision visée (défaut `DEFAULT_PRECISION`). */
  readonly precision?: number;
}

/** Longueur d'arc à `precision` près. */
export function bezierLength(curve: ICubicBezier, options?: IPrecisionOptions): number;
export function pathLength(path: IPath, options?: IPrecisionOptions): number;
/** Longueur parcourue de `from` à `to` dans le sens du tracé (fermeture comprise). */
export function lengthBetween(
  path: IPath,
  from: IPathLocation,
  to: IPathLocation,
  options?: IPrecisionOptions,
): number;
export function edgeRangeLength(
  contour: IContour,
  range: IEdgeRange,
  options?: IPrecisionOptions,
): number;
/** Boîte englobante exacte (extremums par racines de la dérivée, pas d'échantillonnage). */
export function bezierBounds(curve: ICubicBezier): IBounds;
export function pathBounds(path: IPath): IBounds;
/** Étendue le long d'une direction (largeur / hauteur dans un repère tourné). */
export function measureExtent(
  path: IPath,
  direction: IVec2,
): { readonly min: number; readonly max: number; readonly size: number };
/** Aire signée **exacte** d'un tracé fermé (> 0 sens trigonométrique). @throws INVALID_PATH si ouvert. */
export function signedArea(path: IPath): number;
/** Aire matérielle : |extérieur| − Σ |trous|. */
export function contourArea(contour: IContour): number;
/** Centroïde exact de la surface (trous déduits). @throws INVALID_PATH si aire nulle. */
export function contourCentroid(contour: IContour): IVec2;
export function pathOrientation(path: IPath): EOrientation;

export interface IClosestPoint {
  readonly location: IPathLocation;
  readonly point: IVec2;
  readonly distance: number;
}
/** Point du tracé le plus proche de `point`, à `precision` près. */
export function closestPoint(path: IPath, point: IVec2, options?: IPrecisionOptions): IClosestPoint;
/** Angle (radians, dans [0, π]) entre la tangente entrante et la sortante à une ancre :
 * 0 = continuité, π = demi-tour. */
export function cornerAngle(path: IPath, anchorId: string): number;
```

Références : longueur par subdivision adaptative de Gravesen (J. Gravesen, « Adaptive
subdivision and the length and energy of Bézier curves », 1997) combinée à une quadrature de
Gauss-Legendre ; aire et centroïde par la formule de Green intégrée en forme close sur chaque
cubique (exacts, sans aplatissement) ; point le plus proche : estimation sur l'aplatissement
puis raffinement de Newton (P. J. Schneider, « Solving the Nearest-Point-on-Curve Problem »,
Graphics Gems, 1990).

## 9. `validate`

```ts
export const EValidationIssueCode = {
  NON_FINITE_COORDINATE: "non-finite-coordinate",
  DUPLICATE_ANCHOR_ID: "duplicate-anchor-id",
  OPEN_PATH: "open-path", // contour non fermé
  TOO_FEW_ANCHORS: "too-few-anchors", // < 2 (fermé : < 2 avec poignées, < 3 sinon)
  ZERO_AREA: "zero-area",
  SELF_INTERSECTION: "self-intersection",
  PATHS_INTERSECT: "paths-intersect", // extérieur / trou ou trou / trou
  HOLE_OUTSIDE: "hole-outside",
  NESTED_HOLE: "nested-hole", // trou dans un trou
  WRONG_ORIENTATION: "wrong-orientation", // extérieur horaire ou trou anti-horaire
  SHORT_SEGMENT: "short-segment",
  ARC_ORIGIN_MISMATCH: "arc-origin-mismatch", // IArcOrigin incohérente avec la géométrie
  UNKNOWN_LOCATION: "unknown-location", // point nommé / plage sur une ancre absente
} as const;

export const EIssueSeverity = { ERROR: "error", WARNING: "warning" } as const;

export interface IValidationIssue {
  readonly code: EValidationIssueCode;
  readonly severity: EIssueSeverity;
  /** Message en français, prêt à afficher. */
  readonly message: string;
  /** Position du problème sur le tracé, quand elle existe. */
  readonly location?: IPathLocation;
  /** Point du problème (intersection…), en mm. */
  readonly point?: IVec2;
}

export interface IValidateOptions extends IFlattenOptions {
  readonly minSegmentLength?: number;
  readonly namedPoints?: readonly INamedPoint[];
  readonly edgeRanges?: readonly IEdgeRange[];
}

/** Ne lève jamais d'erreur : liste vide = contour valide. */
export function validateContour(
  contour: IContour,
  options?: IValidateOptions,
): readonly IValidationIssue[];
```

Gravités : `WRONG_ORIENTATION`, `SHORT_SEGMENT` et `ARC_ORIGIN_MISMATCH` sont des
avertissements (corrigibles automatiquement) ; le reste est une erreur.

Référence : intersections par balayage et élagage sur boîtes englobantes (« sweep and
prune ») des segments aplatis, puis test exact segment / segment ; O((n + k) log n). La
tolérance d'aplatissement borne l'erreur de détection, documentée sur l'option.

## 10. `edit`

Toute opération renvoie un nouvel objet ; les ancres non touchées sont partagées. Une ancre
ou une poignée modifiée supprime `arc` des deux segments qui la touchent ; une transformation
similitude (translation, rotation, échelle uniforme, miroir) transforme `arc` au lieu de le
supprimer.

```ts
export const EHandleSide = { IN: "in", OUT: "out" } as const;

/** Résultat d'une opération qui change la topologie (ajout / retrait d'ancres). */
export interface IEditResult {
  readonly path: IPath;
  /** Reporte une position de l'ancien tracé sur le nouveau ; `undefined` si elle a disparu. */
  remapLocation(location: IPathLocation): IPathLocation | undefined;
}

/** Insère une ancre sans changer la forme (découpe de Casteljau). Nouvelle ancre SMOOTH
 * (CORNER sur un segment droit), id fourni par `createId`. */
export function insertAnchor(
  path: IPath,
  location: IPathLocation,
  options?: IIdOptions,
): IEditResult & { readonly anchorId: string };
/** Retire une ancre ; les deux segments voisins sont remplacés par la cubique la plus proche
 * (moindres carrés, tangentes extrêmes conservées). @throws INVALID_PATH sous le minimum. */
export function removeAnchor(
  path: IPath,
  anchorId: string,
  options?: IPrecisionOptions,
): IEditResult;
/** Déplace une ancre (ses poignées suivent). */
export function moveAnchor(path: IPath, anchorId: string, position: IVec2): IPath;
/** Modifie une poignée en respectant le type d'ancre (SMOOTH : direction opposée reportée ;
 * SYMMETRIC : direction et longueur ; SHARP : passe en CORNER). */
export function setHandle(path: IPath, anchorId: string, side: EHandleSide, handle: IVec2): IPath;
/** Change le type d'une ancre et ajuste ses poignées (SMOOTH : alignées sur la bissectrice,
 * longueurs gardées ; SYMMETRIC : longueur moyenne ; SHARP : nulles). */
export function setAnchorKind(path: IPath, anchorId: string, kind: EAnchorKind): IPath;
/** Lisse les ancres (poignées de type Catmull-Rom, ancres passées en SMOOTH). */
export function smoothAnchors(path: IPath, anchorIds: readonly string[]): IPath;
export function transformPath(path: IPath, matrix: IMatrix2D): IPath;
/** Applique la matrice, puis rétablit l'orientation si elle inverse les sens (miroir). */
export function transformContour(contour: IContour, matrix: IMatrix2D): IContour;
/** Inverse le sens de parcours (poignées échangées, `arc` inversé). */
export function reversePath(path: IPath): IPath;
/** Extérieur anti-horaire, trous horaires. */
export function normalizeOrientation(contour: IContour): IContour;
/** Complète un demi-tracé ouvert, dont les extrémités sont sur l'axe, par son symétrique :
 * renvoie un tracé fermé. @throws INVALID_PATH si une extrémité n'est pas sur l'axe. */
export function mirrorComplete(halfPath: IPath, axis: ILine, options?: IIdOptions): IPath;

export const EAxis = { X: "x", Y: "y" } as const;
/** Met à l'échelle pour qu'une dimension atteigne `size` (« longueur totale = 210 mm »).
 * `proportional` (défaut vrai) garde les proportions. @throws size ≤ 0 ou dimension nulle. */
export function scaleToSize(
  contour: IContour,
  options: {
    readonly axis: EAxis;
    readonly size: number;
    readonly origin?: IVec2;
    readonly proportional?: boolean;
  },
): IContour;
```

## 11. `offset`

```ts
export const EOffsetJoin = { ROUND: "round", MITER: "miter", BEVEL: "bevel" } as const;

export interface IOffsetOptions extends IFlattenOptions, IIdOptions {
  readonly join?: EOffsetJoin; // défaut ROUND
  readonly miterLimit?: number; // défaut 4
  /** Réajuste le résultat en Bézier (`fitPolyline`) au lieu de garder une polyligne. */
  readonly fit?: boolean;
}

/** Décale un contour (> 0 vers l'extérieur, < 0 vers l'intérieur). Peut produire plusieurs
 * contours (étranglement) ou aucun (contour qui disparaît). */
export function offsetContour(
  contour: IContour,
  distance: number,
  options?: IOffsetOptions,
): readonly IContour[];
```

Référence : décalage de la polyligne aplatie, jointures, puis suppression des boucles
invalides par nombre d'enroulement (X. Chen et S. McMains, « Polygon offsetting by
computing winding numbers », 2005). Pas d'opération booléenne générale (hors périmètre).

## 12. `fit`

```ts
export interface IFitOptions extends IIdOptions {
  /** Écart maximal polyligne / courbe (défaut 0,1 mm). */
  readonly tolerance?: number;
  /** Angle au-delà duquel un point devient un coin (défaut π/4). */
  readonly cornerAngle?: number;
  readonly closed?: boolean;
}

/** Ramer-Douglas-Peucker : retire les points inutiles à `tolerance` près. */
export function simplifyPolyline(points: readonly IVec2[], tolerance: number): readonly IVec2[];
/** Ajuste une polyligne (tracé à main levée, import) en cubiques (P. J. Schneider, « An
 * Algorithm for Automatically Fitting Digitized Curves », Graphics Gems, 1990). */
export function fitPolyline(points: readonly IVec2[], options?: IFitOptions): IPath;
```

## 13. Tests par propriétés (fast-check)

Générateurs : ancres et tracés fermés simples (étoiles et polygones convexes perturbés, pour
garantir l'absence d'auto-intersection), cubiques quelconques, matrices similitudes.

| Invariant                                                                             | Catégorie |
| ------------------------------------------------------------------------------------- | --------- |
| Longueur ≥ distance entre extrémités ; additive par `splitBezier`                     | measure   |
| La boîte englobante contient tous les points échantillonnés                           | measure   |
| Aire et orientation indépendantes du point de départ et d'un `insertAnchor`           | measure   |
| Translation et rotation conservent longueur et aire ; un miroir inverse l'orientation | edit      |
| `insertAnchor` ne déplace aucun point de la courbe (écart < `DEFAULT_PRECISION`)      | edit      |
| `remapLocation` après `insertAnchor` désigne le même point                            | edit      |
| Quand `arc` est présent, la cubique suit l'arc à la tolérance près (D-012)            | path      |
| Après toute opération d'`edit`, la propriété précédente reste vraie                   | edit      |
| Aplatissement : tous les points de la courbe à moins de `tolerance` de la polyligne   | bezier    |
| `fitPolyline` : tous les points d'entrée à moins de `tolerance` de la courbe          | fit       |
| `offsetContour` : distance au contour d'origine = \|distance\| à la tolérance près    | offset    |
| `validateContour` d'un tracé généré simple : aucune erreur                            | validate  |

## 14. Benchmarks (`vitest bench`), budgets proposés

Pour un tracé fermé de 500 ancres (machine de développement, Node) :

| Opération                             | Budget  |
| ------------------------------------- | ------- |
| `flattenPath` (tolérance 0,01 mm)     | < 2 ms  |
| `pathLength`                          | < 2 ms  |
| `validateContour` (contour + 5 trous) | < 10 ms |
| `closestPoint`                        | < 1 ms  |

À reporter dans `docs/specification.md` (§ 11) après validation.

## 15. Points à trancher dans la relecture

1. Préfixe `vec2…` pour les opérations vectorielles (évite les collisions de noms dans la
   portée des démos) : convient-il ?
2. Id par défaut `crypto.randomUUID()` (36 caractères dans le JSON) : ou un id court (8
   caractères aléatoires) ?
3. Nouvelles catégories du § 1 (`errors`, `transform`, `bezier`, `offset`, `fit`).
4. Budgets du § 14.

## 16. Écarts de l'implémentation

Constatés en codant la phase ; à valider avec le reste dans la PR.

### Catégories et nombre d'exports

Le tableau du § 1 donnait des estimations ; la colonne « Ajouts » compare aux sections 2 à 12.

| Dossier          | Exports | Ajouts par rapport à la proposition                                          |
| ---------------- | ------- | ---------------------------------------------------------------------------- |
| `src/errors/`    | 2       |                                                                              |
| `src/units/`     | 15      | `DEFAULT_ARC_TOLERANCE`, `DEFAULT_FIT_TOLERANCE`                             |
| `src/vector/`    | 15      |                                                                              |
| `src/transform/` | 12      |                                                                              |
| `src/bezier/`    | 11      |                                                                              |
| `src/path/`      | 19      | `anchorIndex`, `arcOriginDeviation`, `resolveLocation`, `IResolvedLocation`  |
| `src/create/`    | 12      | **nouvelle** catégorie (création sortie de `path`), avec ses types d'options |
| `src/measure/`   | 18      | `IExtent` (retour de `measureExtent`)                                        |
| `src/validate/`  | 5       |                                                                              |
| `src/edit/`      | 16      | `IScaleToSizeOptions` (options de `scaleToSize` nommées)                     |
| `src/offset/`    | 3       |                                                                              |
| `src/fit/`       | 3       |                                                                              |

`path` (19) et `measure` (18) dépassent la quinzaine d'éléments du `CLAUDE.md` du package ;
ils restent tels quels (relecture de la PR).

Catégories privées (`@internal`, non réexportées, dans la liste `PURE` d'ESLint) :

- `assert` : contrôles de paramètres (`assertFinite`, `assertPositive`, `assertParameter`) et
  accès sûrs (`itemAt`, `valueOf`), qui remplacent les assertions non nulles interdites ;
- `least-squares` : moindres carrés de Schneider (`fitCubic`, `fitError`,
  `chordLengthParams`), partagés par `removeAnchor` et `fitPolyline` ;
- `polygon` : géométrie des polygones (intersections de segments par balayage, enroulement,
  aire), partagée par `validate` et `offset` ;
- `test-utils` : générateurs fast-check et données de test, exclus de la couverture.

### Changements d'API ou d'algorithme

- `IEditResult.remapLocation` est une **propriété** fonction
  (`readonly remapLocation: (location) => …`) et non une méthode : passée seule
  (`locations.map(result.remapLocation)`), elle ne dépend pas de `this` (règle
  `unbound-method`).
- `closestPoint` : le raffinement de Newton (§ 8) est remplacé par une **recherche par section
  dorée** (J. Kiefer, 1953) sur l'intervalle encadrant le meilleur point de l'aplatissement.
  Newton stagnait là où la vitesse de la courbe s'annule (segment droit à poignées nulles) ;
  la section dorée converge toujours sur une fonction unimodale, ce qu'est la distance sur un
  intervalle assez court.
- `fitPolyline` : tangentes aux points de découpe estimées par la méthode de **Bessel**
  (dérivée de la parabole par trois points, paramétrée par la corde), exacte au second ordre
  sur des points inégalement espacés ; la différence centrale de Schneider multipliait les
  cubiques sur la polyligne d'un décalage.
- `offsetContour` : les coins rentrants passent par l'intersection des côtés décalés tant que
  le recul ne dépasse pas la moitié des côtés voisins, et par le sommet sinon (un côté qui
  s'inverserait laisserait une boucle de même orientation, que les nombres d'enroulement ne
  pourraient pas éliminer).

### Benchmarks

Budgets du § 14 tenus et reportés dans `docs/specification.md` (§ 11). Vitest 5 n'a plus de
`bench` global : chaque `*.bench.ts` est un test qui reçoit `bench` du contexte et vérifie
son budget. Les benchmarks importent le package **par son nom** (donc `dist/`, construit par
`pnpm bench`) : sur les sources, le module runner de Vitest passe chaque appel entre modules
par un accesseur, ce qui multipliait les temps par 2 à 5. `tsconfig.json` ramène ce nom aux
sources (`paths`) pour le typage et le lint.
