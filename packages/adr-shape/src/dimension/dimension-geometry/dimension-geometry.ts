import { defined, valueOf } from "../../assert";
import {
  type Dimension,
  EDimensionKind,
  findPart,
  type IEdgeLengthDimension,
  type IExtentDimension,
  type IRadiusDimension,
  type IShapeDocument,
  resolvePlacements,
} from "../../document";
import { EAxis } from "../../edit";
import { pathBounds } from "../../measure";
import { findPathOfAnchor, samplePath } from "../../path";
import { applyToPoint, applyToVector, type IMatrix2D } from "../../transform";
import {
  type IVec2,
  vec2,
  vec2Add,
  vec2Angle,
  vec2Lerp,
  vec2Normalize,
  vec2Scale,
  vec2Sub,
} from "../../vector";
import type { IDimensionGeometry } from "../dimension-geometry-model";
import { dimensionValue, findEdgeRange } from "../dimension-value";
import { linearGeometry, readableAngle, transformGeometry } from "../linear-geometry";
import { pointRefSample } from "../point-ref-sample";
import { radiusCenter } from "../radius-center";

type Shape = Omit<IDimensionGeometry, "value">;

/**
 * Géométrie d'une longueur de plage : ligne de cote parallèle à la corde de la plage.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param matrices - Matrices de placement.
 * @returns La géométrie, sans valeur.
 */
function edgeLengthShape(
  document: IShapeDocument,
  dimension: IEdgeLengthDimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): Shape {
  const part = findPart(document, dimension.partId);
  const { start, end } = findEdgeRange(part, dimension.edgeRange);
  // La valeur, calculée avant, a déjà vérifié que la plage est sur un seul tracé.
  const path = defined(findPathOfAnchor(part.contour, start.anchorId), "tracé de la plage");
  const from = samplePath(path, start).point;
  const to = samplePath(path, end).point;
  return transformGeometry(linearGeometry(from, to, dimension.offset), valueOf(matrices, part.id));
}

/**
 * Géométrie d'une largeur ou hauteur : côté haut (largeur) ou gauche (hauteur) de la boîte
 * pour un décalage positif, côté opposé sinon.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param matrices - Matrices de placement.
 * @returns La géométrie, sans valeur.
 */
function extentShape(
  document: IShapeDocument,
  dimension: IExtentDimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): Shape {
  const part = findPart(document, dimension.partId);
  const { minX, minY, maxX, maxY } = pathBounds(part.contour.outer);
  const positive = dimension.offset >= 0;
  const [from, to] =
    dimension.axis === EAxis.X
      ? [vec2(minX, positive ? maxY : minY), vec2(maxX, positive ? maxY : minY)]
      : [vec2(positive ? minX : maxX, minY), vec2(positive ? minX : maxX, maxY)];
  const local = linearGeometry(from, to, dimension.offset, dimension.axis);
  return transformGeometry(local, valueOf(matrices, part.id));
}

/**
 * Géométrie d'un rayon : ligne du centre vers le point (prolongée de `offset`), flèche sur le
 * point ; sur une portion droite, segment de longueur `offset` le long de la normale.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param matrices - Matrices de placement.
 * @returns La géométrie, sans valeur.
 */
function radiusShape(
  document: IShapeDocument,
  dimension: IRadiusDimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): Shape {
  const resolved = pointRefSample(document, dimension.at, matrices);
  const point = resolved.world;
  const local = radiusCenter(resolved).center;
  const center = local && applyToPoint(resolved.matrix, local);
  const direction = center
    ? vec2Normalize(vec2Sub(point, center))
    : applyToVector(resolved.matrix, resolved.sample.normal);
  const start: IVec2 = center ?? vec2Add(point, vec2Scale(direction, dimension.offset));
  const end = center ? vec2Add(point, vec2Scale(direction, dimension.offset)) : point;
  return {
    extensionLines: [],
    line: [start, end],
    arrows: [{ tip: point, direction: center ? direction : vec2Scale(direction, -1) }],
    ...(center && { center }),
    textPosition: vec2Lerp(start, end, 0.5),
    textAngle: readableAngle(vec2Angle(direction)),
  };
}

/**
 * Géométrie d'une cote, sans sa valeur.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param matrices - Matrices de placement.
 * @returns La géométrie, sans valeur.
 */
function shapeOf(
  document: IShapeDocument,
  dimension: Dimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): Shape {
  switch (dimension.kind) {
    case EDimensionKind.DISTANCE: {
      const from = pointRefSample(document, dimension.from, matrices).world;
      const to = pointRefSample(document, dimension.to, matrices).world;
      return linearGeometry(from, to, dimension.offset, dimension.axis);
    }
    case EDimensionKind.EDGE_LENGTH:
      return edgeLengthShape(document, dimension, matrices);
    case EDimensionKind.EXTENT:
      return extentShape(document, dimension, matrices);
    case EDimensionKind.RADIUS:
      return radiusShape(document, dimension, matrices);
  }
}

/**
 * Géométrie à dessiner d'une cote, dans le repère du document : lignes d'attache, ligne de
 * cote décalée de `offset`, flèches, centre (rayon), position et angle du texte, valeur.
 * Distance : ligne parallèle à la mesure (ou à l'axe de projection), à gauche de
 * `from` → `to` pour un décalage positif. Longueur de plage : parallèle à la corde de la
 * plage. Largeur / hauteur : au-dessus / à gauche de la pièce pour un décalage positif.
 * Rayon : du centre vers le point.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @returns La géométrie.
 * @throws {@link ShapeError} Voir {@link measureDimension}.
 * @example
 * ```ts
 * const { line, textPosition, value } = dimensionGeometry(document, dimension);
 * ```
 * @since 0.1.0
 */
export function dimensionGeometry(
  document: IShapeDocument,
  dimension: Dimension,
): IDimensionGeometry {
  const matrices = resolvePlacements(document);
  const value = dimensionValue(document, dimension, matrices);
  return { value, ...shapeOf(document, dimension, matrices) };
}
