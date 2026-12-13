---
skill: adr-shape
description: >-
  À utiliser pour développer ou utiliser @etiennea20/adr-shape : conception d'objets à partir de
  profils 2D dans une application web : tracés de Bézier précis en millimètres, contours avec
  trous, mesures et cotes, validation géométrique, édition pure, aimantation, pièces et
  assemblage, document sérialisable et historique de commandes, import / export SVG, DXF et
  gabarit imprimable, matériaux. Sous-chemins : /schema (zod, migrations), /mesh (épaisseur,
  profils de bord, loft, STL / GLB), /texture et /texture-node (sharp), /three, /react (hooks
  headless de l'éditeur et du configurateur), /react-konva (ShapeCanvas), /react-three
  (ShapeViewer), /mui (ShapeEditor, ConfiguratorStepper). Donne l'inventaire des éléments
  publics, leur signature, leurs erreurs et un exemple d'utilisation.
---

# SKILLS : @etiennea20/adr-shape

## Introduction

Bibliothèque générique pour concevoir des objets à partir de profils 2D : édition de tracés
en millimètres, mesures, assemblage de pièces, volume, matériaux, aperçu 3D, configurateur
par étapes et exports de fabrication. Aucune notion métier dans l'API.

**En développement** (phase 0 du plan) : les points d'entrée existent mais n'exportent encore
aucun élément, et le package n'est pas encore publié sur npm.

- Unité interne unique : le millimètre ; repère mathématique (y vers le haut).
- Le cœur, `/schema`, `/mesh`, `/texture`, `/texture-node` et `/three` sont purs et sans
  `"use client"` (Node, Web Worker, composant serveur) ; `/react`, `/react-konva`,
  `/react-three` et `/mui` portent `"use client"`.
- Points d'entrée : `@etiennea20/adr-shape` (cœur, sans peerDependency),
  `@etiennea20/adr-shape/schema` (`zod`), `/mesh`, `/texture`, `/texture-node` (`sharp`),
  `/three` (`three`), `/react` (`react`), `/react-konva` (`konva`, `react-konva`),
  `/react-three` (`three`, `@react-three/fiber`, `@react-three/drei`) et `/mui`
  (`@mui/material`, emotion, `@etiennea20/adr-react`).

## Table des matières

- [errors](#errors) : erreurs levées par la bibliothèque et leurs codes stables
  - [`EShapeErrorCode`](#eshapeerrorcode)
  - [`ShapeError`](#shapeerror)
- [units](#units) : unités de longueur, conversions, angles et tolérances
  - [`degreesToRadians`](#degreestoradians)
  - [`radiansToDegrees`](#radianstodegrees)
  - [`IUnitOptions`](#iunitoptions)
  - [`convertLength`](#convertlength)
  - [`toMillimeters`](#tomillimeters)
  - [`fromMillimeters`](#frommillimeters)
  - [`ELengthUnit`](#elengthunit)
  - [`DEFAULT_DPI`](#default_dpi)
  - [`nearlyEqual`](#nearlyequal)
  - [`EPSILON`](#epsilon)
  - [`DEFAULT_PRECISION`](#default_precision)
  - [`DEFAULT_FLATTEN_TOLERANCE`](#default_flatten_tolerance)
  - [`DEFAULT_MIN_SEGMENT_LENGTH`](#default_min_segment_length)
- [vector](#vector) : vecteurs et points 2D et leurs opérations
  - [`vec2Add`](#vec2add)
  - [`vec2Sub`](#vec2sub)
  - [`vec2Scale`](#vec2scale)
  - [`vec2Lerp`](#vec2lerp)
  - [`vec2Length`](#vec2length)
  - [`vec2Distance`](#vec2distance)
  - [`vec2Normalize`](#vec2normalize)
  - [`vec2Angle`](#vec2angle)
  - [`vec2Dot`](#vec2dot)
  - [`vec2Cross`](#vec2cross)
  - [`vec2Perp`](#vec2perp)
  - [`vec2Rotate`](#vec2rotate)
  - [`IVec2`](#ivec2)
  - [`vec2`](#vec2)
  - [`vec2Equals`](#vec2equals)
- [transform](#transform) : matrices affines 2D (translation, rotation, échelle, symétrie)
  - [`applyToPoint`](#applytopoint)
  - [`applyToVector`](#applytovector)
  - [`IMatrix2D`](#imatrix2d)
  - [`IDENTITY_MATRIX`](#identity_matrix)
  - [`ILine`](#iline)
  - [`translationMatrix`](#translationmatrix)
  - [`rotationMatrix`](#rotationmatrix)
  - [`scalingMatrix`](#scalingmatrix)
  - [`mirrorMatrix`](#mirrormatrix)
  - [`multiplyMatrices`](#multiplymatrices)
  - [`invertMatrix`](#invertmatrix)
  - [`isMirroring`](#ismirroring)

## errors

### `EShapeErrorCode`

| Champ          | Valeur                                                 |
| -------------- | ------------------------------------------------------ |
| Catégorie      | `errors`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                |
| Statut         | stable                                                 |
| Depuis         | 0.1.0                                                  |
| Source         | `src/errors/shape-error-code/shape-error-code.ts`      |
| Tests          | `src/errors/shape-error-code/shape-error-code.test.ts` |

**Signature**

```ts
const EShapeErrorCode = {
  INVALID_ARGUMENT: "invalid-argument",
  INVALID_PARAMETER: "invalid-parameter",
  ANCHOR_NOT_FOUND: "anchor-not-found",
  INVALID_PATH: "invalid-path",
  SINGULAR_MATRIX: "singular-matrix",
} as const;
```

**Description** : codes stables des erreurs levées par adr-shape, portés par `ShapeError`. À utiliser pour traduire ou trier une erreur dans l'application : le code ne change pas d'une version à l'autre, contrairement au message (en français).

**Valeurs**

- `INVALID_ARGUMENT` (`"invalid-argument"`) : argument invalide : tolérance ≤ 0, dimension ≤ 0, valeur non finie…
- `INVALID_PARAMETER` (`"invalid-parameter"`) : paramètre de courbe `t` hors de [0, 1].
- `ANCHOR_NOT_FOUND` (`"anchor-not-found"`) : aucune ancre ne porte l'identifiant demandé.
- `INVALID_PATH` (`"invalid-path"`) : tracé inadapté à l'opération : trop peu d'ancres, tracé ouvert attendu fermé…
- `SINGULAR_MATRIX` (`"singular-matrix"`) : matrice non inversible (déterminant nul).

**Erreurs** : aucune.

**Exemple**

```ts
try {
  pathSegment(path, "inconnue");
} catch (error) {
  if (error instanceof ShapeError && error.code === EShapeErrorCode.ANCHOR_NOT_FOUND) {
    // ancre supprimée entre-temps
  }
}
```

### `ShapeError`

| Champ          | Valeur                                       |
| -------------- | -------------------------------------------- |
| Catégorie      | `errors`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                      |
| Statut         | stable                                       |
| Depuis         | 0.1.0                                        |
| Source         | `src/errors/shape-error/shape-error.ts`      |
| Tests          | `src/errors/shape-error/shape-error.test.ts` |

**Signature**

```ts
class ShapeError extends Error {
  readonly code: EShapeErrorCode;
  readonly details: Readonly<Record<string, unknown>>;
  constructor(code: EShapeErrorCode, message: string, details: Record<string, unknown> = {});
}
```

**Description** : erreur levée par les fonctions d'adr-shape : message en français, `code` stable et détails facultatifs (identifiant d'ancre, valeur reçue…). Les fonctions ne lèvent une erreur que pour un paramètre invalide (tolérance négative, ancre inexistante…). Les défauts géométriques d'un contour ne sont pas des erreurs : ils sont renvoyés par `validateContour`.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
throw new ShapeError(EShapeErrorCode.ANCHOR_NOT_FOUND, "Ancre « a3 » introuvable.", {
  anchorId: "a3",
});
```

## units

### `degreesToRadians`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `units`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/units/angle-conversion/angle-conversion.ts`      |
| Tests          | `src/units/angle-conversion/angle-conversion.test.ts` |

**Signature**

```ts
function degreesToRadians(degrees: number): number;
```

**Description** : convertit un angle de degrés en radians (unité interne des angles).

**Paramètres**

- `degrees` : angle en degrés.

**Retour** : l'angle en radians.

**Erreurs** : aucune.

**Exemple**

```ts
degreesToRadians(180); // Math.PI
```

### `radiansToDegrees`

| Champ          | Valeur                                                |
| -------------- | ----------------------------------------------------- |
| Catégorie      | `units`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                               |
| Statut         | stable                                                |
| Depuis         | 0.1.0                                                 |
| Source         | `src/units/angle-conversion/angle-conversion.ts`      |
| Tests          | `src/units/angle-conversion/angle-conversion.test.ts` |

**Signature**

```ts
function radiansToDegrees(radians: number): number;
```

**Description** : convertit un angle de radians en degrés (affichage, saisie).

**Paramètres**

- `radians` : angle en radians.

**Retour** : l'angle en degrés.

**Erreurs** : aucune.

**Exemple**

```ts
radiansToDegrees(Math.PI / 2); // 90
```

### `IUnitOptions`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
interface IUnitOptions {
  readonly dpi?: number;
}
```

**Description** : options de conversion d'unités.

**Membres**

- `dpi` : résolution en pixels par pouce, pour l'unité `px` (défaut `DEFAULT_DPI`).

**Erreurs** : aucune.

**Exemple**

```ts
const options: IUnitOptions = { dpi: 300 };
```

### `convertLength`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function convertLength(
  value: number,
  from: ELengthUnit,
  to: ELengthUnit,
  options: IUnitOptions = {},
): number;
```

**Description** : convertit une longueur d'une unité vers une autre. À utiliser aux frontières : saisie d'une cote en pouces, import d'un SVG en pixels, affichage en centimètres. Les calculs internes restent en millimètres.

**Paramètres**

- `value` : longueur à convertir.
- `from` : unité de `value`.
- `to` : unité souhaitée.
- `options` : résolution pour les pixels.

**Retour** : la longueur exprimée dans l'unité `to`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si `value` n'est pas fini ou si `dpi` n'est pas strictement positif.

**Exemple**

```ts
convertLength(2, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 50.8
convertLength(300, ELengthUnit.PIXEL, ELengthUnit.MILLIMETER, { dpi: 300 }); // 25.4
```

### `toMillimeters`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function toMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
```

**Description** : convertit une longueur vers les millimètres (unité interne).

**Paramètres**

- `value` : longueur à convertir.
- `unit` : unité de `value`.
- `options` : résolution pour les pixels.

**Retour** : la longueur en millimètres.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (voir `convertLength`).

**Exemple**

```ts
toMillimeters(21, ELengthUnit.CENTIMETER); // 210
```

### `fromMillimeters`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `units`                                           |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/units/convert-length/convert-length.ts`      |
| Tests          | `src/units/convert-length/convert-length.test.ts` |

**Signature**

```ts
function fromMillimeters(value: number, unit: ELengthUnit, options?: IUnitOptions): number;
```

**Description** : convertit une longueur en millimètres vers une autre unité (affichage, export).

**Paramètres**

- `value` : longueur en millimètres.
- `unit` : unité souhaitée.
- `options` : résolution pour les pixels.

**Retour** : la longueur dans l'unité `unit`.

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` (voir `convertLength`).

**Exemple**

```ts
fromMillimeters(254, ELengthUnit.INCH); // 10
```

### `ELengthUnit`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `units`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/units/length-unit/length-unit.ts`      |
| Tests          | `src/units/length-unit/length-unit.test.ts` |

**Signature**

```ts
const ELengthUnit = {
  MILLIMETER: "mm",
  CENTIMETER: "cm",
  METER: "m",
  INCH: "in",
  POINT: "pt",
  PIXEL: "px",
} as const;
```

**Description** : unités de longueur reconnues aux frontières de la bibliothèque (affichage, import, export). En interne, toute longueur est en millimètres.

**Valeurs**

- `MILLIMETER` (`"mm"`) : millimètre, unité interne.
- `CENTIMETER` (`"cm"`) : centimètre.
- `METER` (`"m"`) : mètre.
- `INCH` (`"in"`) : pouce (25,4 mm).
- `POINT` (`"pt"`) : point typographique (1/72 de pouce).
- `PIXEL` (`"px"`) : pixel : sa taille dépend de la résolution (`dpi`).

**Erreurs** : aucune.

**Exemple**

```ts
convertLength(1, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 25.4
```

### `DEFAULT_DPI`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `units`                                     |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/units/length-unit/length-unit.ts`      |
| Tests          | `src/units/length-unit/length-unit.test.ts` |

**Signature**

```ts
const DEFAULT_DPI = 96;
```

**Description** : résolution de référence pour les pixels : 96 pixels par pouce (pixel CSS).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
convertLength(96, ELengthUnit.PIXEL, ELengthUnit.INCH); // 1 (à DEFAULT_DPI)
```

### `nearlyEqual`

| Champ          | Valeur                                        |
| -------------- | --------------------------------------------- |
| Catégorie      | `units`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                       |
| Statut         | stable                                        |
| Depuis         | 0.1.0                                         |
| Source         | `src/units/nearly-equal/nearly-equal.ts`      |
| Tests          | `src/units/nearly-equal/nearly-equal.test.ts` |

**Signature**

```ts
function nearlyEqual(a: number, b: number, epsilon: number = EPSILON): boolean;
```

**Description** : compare deux nombres à une tolérance absolue près. À utiliser à la place de `===` pour des coordonnées ou des longueurs calculées.

**Paramètres**

- `a` : premier nombre.
- `b` : second nombre.
- `epsilon` : écart toléré (défaut `EPSILON`).

**Retour** : `true` si `|a - b| ≤ epsilon`.

**Erreurs** : aucune.

**Exemple**

```ts
nearlyEqual(0.1 + 0.2, 0.3); // true
nearlyEqual(10, 10.004, 0.01); // true
```

### `EPSILON`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const EPSILON = 1e-9;
```

**Description** : seuil d'égalité des coordonnées, en millimètres (1e-9 mm). Sous ce seuil, deux points sont confondus et un vecteur est considéré comme nul. Choisi très en dessous de la précision exigée (0,01 mm) mais au-dessus du bruit des calculs en double précision sur des pièces de 2 m (ordre de 1e-13 mm).

**Valeurs**

**Erreurs** : aucune.

**Exemple**

```ts
nearlyEqual(0.1 + 0.2, 0.3, EPSILON); // true
```

### `DEFAULT_PRECISION`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_PRECISION = 1e-4;
```

**Description** : précision visée par défaut des calculs itératifs (longueur d'arc, point le plus proche), en millimètres (1e-4 mm, cent fois mieux que la précision exigée de 0,01 mm).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
pathLength(path, { precision: DEFAULT_PRECISION });
```

### `DEFAULT_FLATTEN_TOLERANCE`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_FLATTEN_TOLERANCE = 0.01;
```

**Description** : écart maximal par défaut entre une courbe et sa polyligne d'aplatissement, en millimètres (0,01 mm : la précision exigée, suffisante pour l'affichage et la validation).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
flattenPath(path, { tolerance: DEFAULT_FLATTEN_TOLERANCE });
```

### `DEFAULT_MIN_SEGMENT_LENGTH`

| Champ          | Valeur                                    |
| -------------- | ----------------------------------------- |
| Catégorie      | `units`                                   |
| Point d'entrée | `@etiennea20/adr-shape`                   |
| Statut         | stable                                    |
| Depuis         | 0.1.0                                     |
| Source         | `src/units/tolerances/tolerances.ts`      |
| Tests          | `src/units/tolerances/tolerances.test.ts` |

**Signature**

```ts
const DEFAULT_MIN_SEGMENT_LENGTH = 0.01;
```

**Description** : longueur de segment sous laquelle la validation émet un avertissement, en millimètres (0,01 mm : un segment plus court n'est pas fabricable et fausse les tangentes).

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
validateContour(contour, { minSegmentLength: DEFAULT_MIN_SEGMENT_LENGTH });
```

## vector

### `vec2Add`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Add(a: IVec2, b: IVec2): IVec2;
```

**Description** : additionne deux vecteurs (ou translate un point d'un vecteur).

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a + b`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Add(vec2(1, 2), vec2(10, 20)); // { x: 11, y: 22 }
```

### `vec2Sub`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Sub(a: IVec2, b: IVec2): IVec2;
```

**Description** : soustrait deux vecteurs (vecteur allant de `b` à `a`).

**Paramètres**

- `a` : vecteur dont on soustrait.
- `b` : vecteur soustrait.

**Retour** : `a - b`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Sub(vec2(5, 5), vec2(2, 1)); // { x: 3, y: 4 }
```

### `vec2Scale`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Scale(v: IVec2, factor: number): IVec2;
```

**Description** : multiplie un vecteur par un nombre.

**Paramètres**

- `v` : vecteur.
- `factor` : facteur.

**Retour** : `v × factor`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Scale(vec2(1, -2), 3); // { x: 3, y: -6 }
```

### `vec2Lerp`

| Champ          | Valeur                                               |
| -------------- | ---------------------------------------------------- |
| Catégorie      | `vector`                                             |
| Point d'entrée | `@etiennea20/adr-shape`                              |
| Statut         | stable                                               |
| Depuis         | 0.1.0                                                |
| Source         | `src/vector/vec2-arithmetic/vec2-arithmetic.ts`      |
| Tests          | `src/vector/vec2-arithmetic/vec2-arithmetic.test.ts` |

**Signature**

```ts
function vec2Lerp(a: IVec2, b: IVec2, t: number): IVec2;
```

**Description** : interpolation linéaire entre deux points.

**Paramètres**

- `a` : point pour `t = 0`.
- `b` : point pour `t = 1`.
- `t` : paramètre (non borné : extrapole hors de [0, 1]).

**Retour** : `a + (b - a) × t`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Lerp(vec2(0, 0), vec2(10, 20), 0.5); // { x: 5, y: 10 }
```

### `vec2Length`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Length(v: IVec2): number;
```

**Description** : longueur (norme euclidienne) d'un vecteur.

**Paramètres**

- `v` : vecteur.

**Retour** : `√(x² + y²)`, sans dépassement de capacité (`Math.hypot`).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Length(vec2(3, 4)); // 5
```

### `vec2Distance`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Distance(a: IVec2, b: IVec2): number;
```

**Description** : distance entre deux points.

**Paramètres**

- `a` : premier point.
- `b` : second point.

**Retour** : la distance euclidienne, en millimètres.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Distance(vec2(0, 0), vec2(3, 4)); // 5
```

### `vec2Normalize`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Normalize(v: IVec2): IVec2;
```

**Description** : vecteur unitaire de même direction. Un vecteur plus court que `EPSILON` n'a pas de direction fiable : le résultat est alors le vecteur nul, jamais `NaN`.

**Paramètres**

- `v` : vecteur.

**Retour** : le vecteur de longueur 1, ou `{ x: 0, y: 0 }` pour un vecteur (quasi) nul.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Normalize(vec2(0, 5)); // { x: 0, y: 1 }
vec2Normalize(vec2(0, 0)); // { x: 0, y: 0 }
```

### `vec2Angle`

| Champ          | Valeur                                         |
| -------------- | ---------------------------------------------- |
| Catégorie      | `vector`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                        |
| Statut         | stable                                         |
| Depuis         | 0.1.0                                          |
| Source         | `src/vector/vec2-metrics/vec2-metrics.ts`      |
| Tests          | `src/vector/vec2-metrics/vec2-metrics.test.ts` |

**Signature**

```ts
function vec2Angle(v: IVec2): number;
```

**Description** : angle polaire d'un vecteur, mesuré depuis l'axe des x dans le sens trigonométrique.

**Paramètres**

- `v` : vecteur.

**Retour** : l'angle en radians, dans ]-π, π] (0 pour le vecteur nul).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Angle(vec2(0, 1)); // Math.PI / 2
vec2Angle(vec2(-1, 0)); // Math.PI
```

### `vec2Dot`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-products/vec2-products.ts`      |
| Tests          | `src/vector/vec2-products/vec2-products.test.ts` |

**Signature**

```ts
function vec2Dot(a: IVec2, b: IVec2): number;
```

**Description** : produit scalaire.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a.x × b.x + a.y × b.y` (0 si les vecteurs sont perpendiculaires).

**Erreurs** : aucune.

**Exemple**

```ts
vec2Dot(vec2(1, 0), vec2(0, 1)); // 0
```

### `vec2Cross`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-products/vec2-products.ts`      |
| Tests          | `src/vector/vec2-products/vec2-products.test.ts` |

**Signature**

```ts
function vec2Cross(a: IVec2, b: IVec2): number;
```

**Description** : produit vectoriel 2D (composante z du produit vectoriel 3D). Son signe donne le sens de rotation : positif si `b` est à gauche de `a` (sens trigonométrique), négatif s'il est à droite, nul s'ils sont colinéaires.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.

**Retour** : `a.x × b.y − a.y × b.x`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Cross(vec2(1, 0), vec2(0, 1)); // 1 (b est à gauche de a)
```

### `vec2Perp`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-rotation/vec2-rotation.ts`      |
| Tests          | `src/vector/vec2-rotation/vec2-rotation.test.ts` |

**Signature**

```ts
function vec2Perp(v: IVec2): IVec2;
```

**Description** : perpendiculaire à gauche : rotation de +90° (sens trigonométrique). Donne la normale à gauche d'une tangente : `vec2Perp(tangent)`.

**Paramètres**

- `v` : vecteur.

**Retour** : `{ x: -v.y, y: v.x }`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Perp(vec2(1, 0)); // { x: 0, y: 1 }
```

### `vec2Rotate`

| Champ          | Valeur                                           |
| -------------- | ------------------------------------------------ |
| Catégorie      | `vector`                                         |
| Point d'entrée | `@etiennea20/adr-shape`                          |
| Statut         | stable                                           |
| Depuis         | 0.1.0                                            |
| Source         | `src/vector/vec2-rotation/vec2-rotation.ts`      |
| Tests          | `src/vector/vec2-rotation/vec2-rotation.test.ts` |

**Signature**

```ts
function vec2Rotate(v: IVec2, angle: number, origin: IVec2 = { x: 0, y: 0 }): IVec2;
```

**Description** : fait tourner un vecteur, ou un point autour d'un centre.

**Paramètres**

- `v` : vecteur ou point.
- `angle` : angle en radians (positif : sens trigonométrique).
- `origin` : centre de rotation pour un point (défaut : l'origine).

**Retour** : le vecteur ou le point tourné.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Rotate(vec2(1, 0), Math.PI / 2); // ≈ { x: 0, y: 1 }
vec2Rotate(vec2(2, 1), Math.PI, vec2(1, 1)); // ≈ { x: 0, y: 1 }
```

### `IVec2`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
interface IVec2 {
  readonly x: number;
  readonly y: number;
}
```

**Description** : vecteur ou point 2D, en millimètres, dans le repère mathématique (y vers le haut). Objet simple en lecture seule : les opérations `vec2…` en renvoient toujours un nouveau.

**Membres**

- `x` : abscisse (mm).
- `y` : ordonnée (mm), vers le haut.

**Erreurs** : aucune.

**Exemple**

```ts
const origin: IVec2 = { x: 0, y: 0 };
```

### `vec2`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
function vec2(x: number, y: number): IVec2;
```

**Description** : crée un vecteur.

**Paramètres**

- `x` : abscisse (mm).
- `y` : ordonnée (mm).

**Retour** : le vecteur `{ x, y }`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2(10, 20); // { x: 10, y: 20 }
```

### `vec2Equals`

| Champ          | Valeur                         |
| -------------- | ------------------------------ |
| Catégorie      | `vector`                       |
| Point d'entrée | `@etiennea20/adr-shape`        |
| Statut         | stable                         |
| Depuis         | 0.1.0                          |
| Source         | `src/vector/vec2/vec2.ts`      |
| Tests          | `src/vector/vec2/vec2.test.ts` |

**Signature**

```ts
function vec2Equals(a: IVec2, b: IVec2, epsilon: number = EPSILON): boolean;
```

**Description** : compare deux vecteurs composante par composante à une tolérance près.

**Paramètres**

- `a` : premier vecteur.
- `b` : second vecteur.
- `epsilon` : écart toléré par composante (défaut `EPSILON`).

**Retour** : `true` si les deux composantes diffèrent d'au plus `epsilon`.

**Erreurs** : aucune.

**Exemple**

```ts
vec2Equals(vec2(0.1 + 0.2, 0), vec2(0.3, 0)); // true
```

## transform

### `applyToPoint`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `transform`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/transform/apply-matrix/apply-matrix.ts`      |
| Tests          | `src/transform/apply-matrix/apply-matrix.test.ts` |

**Signature**

```ts
function applyToPoint(matrix: IMatrix2D, point: IVec2): IVec2;
```

**Description** : applique une matrice à un point (translation comprise).

**Paramètres**

- `matrix` : transformation.
- `point` : point (mm).

**Retour** : le point transformé.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(translationMatrix(10, 0), vec2(1, 1)); // { x: 11, y: 1 }
```

### `applyToVector`

| Champ          | Valeur                                            |
| -------------- | ------------------------------------------------- |
| Catégorie      | `transform`                                       |
| Point d'entrée | `@etiennea20/adr-shape`                           |
| Statut         | stable                                            |
| Depuis         | 0.1.0                                             |
| Source         | `src/transform/apply-matrix/apply-matrix.ts`      |
| Tests          | `src/transform/apply-matrix/apply-matrix.test.ts` |

**Signature**

```ts
function applyToVector(matrix: IMatrix2D, vector: IVec2): IVec2;
```

**Description** : applique une matrice à un vecteur, sans la translation. À utiliser pour les poignées d'ancre, relatives à leur ancre : une translation ne les modifie pas.

**Paramètres**

- `matrix` : transformation.
- `vector` : vecteur (mm).

**Retour** : le vecteur transformé.

**Erreurs** : aucune.

**Exemple**

```ts
applyToVector(translationMatrix(10, 0), vec2(1, 1)); // { x: 1, y: 1 }
```

### `IMatrix2D`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `transform`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/transform/matrix-2d/matrix-2d.ts`      |
| Tests          | `src/transform/matrix-2d/matrix-2d.test.ts` |

**Signature**

```ts
interface IMatrix2D {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}
```

**Description** : matrice affine 2D, convention SVG / Canvas : `x' = a·x + c·y + e`, `y' = b·x + d·y + f`. Décrit toute combinaison de translation, rotation, mise à l'échelle et symétrie. Se compose avec `multiplyMatrices` et s'applique avec `applyToPoint`.

**Membres**

- `a` : coefficient x → x.
- `b` : coefficient x → y.
- `c` : coefficient y → x.
- `d` : coefficient y → y.
- `e` : translation en x (mm).
- `f` : translation en y (mm).

**Erreurs** : aucune.

**Exemple**

```ts
const shift: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 10, f: 0 }; // translation de 10 mm
```

### `IDENTITY_MATRIX`

| Champ          | Valeur                                      |
| -------------- | ------------------------------------------- |
| Catégorie      | `transform`                                 |
| Point d'entrée | `@etiennea20/adr-shape`                     |
| Statut         | stable                                      |
| Depuis         | 0.1.0                                       |
| Source         | `src/transform/matrix-2d/matrix-2d.ts`      |
| Tests          | `src/transform/matrix-2d/matrix-2d.test.ts` |

**Signature**

```ts
const IDENTITY_MATRIX: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
```

**Description** : matrice identité : ne transforme rien.

**Paramètres** : aucun.

**Retour** : sans objet.

**Erreurs** : aucune.

**Exemple**

```ts
multiplyMatrices(IDENTITY_MATRIX, m); // égale à m
```

### `ILine`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
interface ILine {
  readonly point: IVec2;
  readonly direction: IVec2;
}
```

**Description** : droite infinie : un point de passage et une direction (non nulle, pas forcément unitaire). Sert d'axe de symétrie.

**Membres**

- `point` : point de passage (mm).
- `direction` : direction de la droite.

**Erreurs** : aucune.

**Exemple**

```ts
const verticalAxis: ILine = { point: vec2(0, 0), direction: vec2(0, 1) };
```

### `translationMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function translationMatrix(dx: number, dy: number): IMatrix2D;
```

**Description** : matrice de translation.

**Paramètres**

- `dx` : déplacement en x (mm).
- `dy` : déplacement en y (mm).

**Retour** : la matrice de translation.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(translationMatrix(5, -2), vec2(0, 0)); // { x: 5, y: -2 }
```

### `rotationMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function rotationMatrix(angle: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D;
```

**Description** : matrice de rotation autour d'un centre.

**Paramètres**

- `angle` : angle en radians (positif : sens trigonométrique).
- `origin` : centre de rotation (défaut : l'origine).

**Retour** : la matrice de rotation.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(rotationMatrix(Math.PI / 2), vec2(1, 0)); // ≈ { x: 0, y: 1 }
```

### `scalingMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function scalingMatrix(sx: number, sy: number, origin: IVec2 = { x: 0, y: 0 }): IMatrix2D;
```

**Description** : matrice de mise à l'échelle depuis un point fixe.

**Paramètres**

- `sx` : facteur en x (négatif : symétrie par rapport à l'axe vertical passant par `origin`).
- `sy` : facteur en y.
- `origin` : point fixe (défaut : l'origine).

**Retour** : la matrice de mise à l'échelle.

**Erreurs** : aucune.

**Exemple**

```ts
applyToPoint(scalingMatrix(2, 2, vec2(10, 10)), vec2(11, 10)); // { x: 12, y: 10 }
```

### `mirrorMatrix`

| Champ          | Valeur                                                    |
| -------------- | --------------------------------------------------------- |
| Catégorie      | `transform`                                               |
| Point d'entrée | `@etiennea20/adr-shape`                                   |
| Statut         | stable                                                    |
| Depuis         | 0.1.0                                                     |
| Source         | `src/transform/matrix-factories/matrix-factories.ts`      |
| Tests          | `src/transform/matrix-factories/matrix-factories.test.ts` |

**Signature**

```ts
function mirrorMatrix(axis: ILine): IMatrix2D;
```

**Description** : matrice de symétrie par rapport à une droite.

**Paramètres**

- `axis` : axe de symétrie.

**Retour** : la matrice de symétrie (elle inverse l'orientation : voir `isMirroring`).

**Erreurs** : `ShapeError` `INVALID_ARGUMENT` si la direction de l'axe est nulle.

**Exemple**

```ts
const axis = { point: vec2(10, 0), direction: vec2(0, 1) };
applyToPoint(mirrorMatrix(axis), vec2(12, 3)); // ≈ { x: 8, y: 3 }
```

### `multiplyMatrices`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function multiplyMatrices(m1: IMatrix2D, m2: IMatrix2D): IMatrix2D;
```

**Description** : compose deux transformations : le résultat applique `m2`, puis `m1`.

**Paramètres**

- `m1` : transformation appliquée en second.
- `m2` : transformation appliquée en premier.

**Retour** : la matrice `m1 × m2`.

**Erreurs** : aucune.

**Exemple**

```ts
// Tourner de 90° autour de l'origine, puis translater de 10 mm en x :
multiplyMatrices(translationMatrix(10, 0), rotationMatrix(Math.PI / 2));
```

### `invertMatrix`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function invertMatrix(matrix: IMatrix2D): IMatrix2D;
```

**Description** : inverse une transformation (pour revenir du repère transformé au repère d'origine).

**Paramètres**

- `matrix` : transformation à inverser.

**Retour** : la matrice inverse.

**Erreurs** : `ShapeError` `SINGULAR_MATRIX` si la matrice n'est pas inversible (échelle nulle sur un axe), ou si un coefficient n'est pas fini.

**Exemple**

```ts
const back = invertMatrix(rotationMatrix(0.3));
applyToPoint(back, applyToPoint(rotationMatrix(0.3), p)); // ≈ p
```

### `isMirroring`

| Champ          | Valeur                                                      |
| -------------- | ----------------------------------------------------------- |
| Catégorie      | `transform`                                                 |
| Point d'entrée | `@etiennea20/adr-shape`                                     |
| Statut         | stable                                                      |
| Depuis         | 0.1.0                                                       |
| Source         | `src/transform/matrix-operations/matrix-operations.ts`      |
| Tests          | `src/transform/matrix-operations/matrix-operations.test.ts` |

**Signature**

```ts
function isMirroring(matrix: IMatrix2D): boolean;
```

**Description** : indique si une transformation inverse l'orientation (symétrie, échelle négative sur un axe) : un contour parcouru dans le sens trigonométrique devient horaire.

**Paramètres**

- `matrix` : transformation.

**Retour** : `true` si le déterminant est négatif.

**Erreurs** : aucune.

**Exemple**

```ts
isMirroring(scalingMatrix(-1, 1)); // true
isMirroring(rotationMatrix(Math.PI)); // false
```
