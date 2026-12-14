import { defined } from "../../assert";
import { type ISetContourCommand, EShapeCommandType } from "../../command";
import {
  type Dimension,
  EDimensionKind,
  findPart,
  type IPart,
  type IShapeDocument,
} from "../../document";
import { transformContour } from "../../edit";
import { pathBounds } from "../../measure";
import { findPathOfAnchor, samplePath } from "../../path";
import { type IMatrix2D, scalingMatrix } from "../../transform";
import { EPSILON } from "../../units";
import { type IVec2, vec2 } from "../../vector";
import { dimensionValue, findEdgeRange } from "../dimension-value";
import { notDrivable } from "../not-drivable";
import { pointRefSample } from "../point-ref-sample";

/**
 * Pièce mise à l'échelle par une cote et point fixe (repère de la pièce).
 *
 * @param document - Document.
 * @param dimension - Cote pilotante.
 * @param matrices - Matrices de placement.
 * @returns La pièce et le point fixe.
 * @throws {@link ShapeError} `NOT_DRIVABLE` pour un rayon ou une distance entre deux pièces.
 */
function scaleTarget(
  document: IShapeDocument,
  dimension: Dimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): { readonly part: IPart; readonly origin: IVec2 } {
  switch (dimension.kind) {
    case EDimensionKind.DISTANCE: {
      if (dimension.from.partId !== dimension.to.partId) {
        throw notDrivable(dimension, "une mise à l'échelle ne vise qu'une pièce");
      }
      const from = pointRefSample(document, dimension.from, matrices);
      return { part: from.part, origin: from.sample.point };
    }
    case EDimensionKind.EDGE_LENGTH: {
      const part = findPart(document, dimension.partId);
      const { start } = findEdgeRange(part, dimension.edgeRange);
      const path = defined(findPathOfAnchor(part.contour, start.anchorId), "tracé de la plage");
      return { part, origin: samplePath(path, start).point };
    }
    case EDimensionKind.EXTENT: {
      const part = findPart(document, dimension.partId);
      const { minX, minY } = pathBounds(part.contour.outer);
      return { part, origin: vec2(minX, minY) };
    }
    case EDimensionKind.RADIUS:
      throw notDrivable(dimension, "un rayon se règle en éditant le tracé");
  }
}

/**
 * Commande d'une cote `SCALE` : la pièce est mise à l'échelle proportionnellement autour de
 * `from` (distance), du début de la plage (longueur de plage) ou du coin inférieur gauche de
 * sa boîte (largeur / hauteur), pour que la cote vaille `value`.
 *
 * @param document - Document.
 * @param dimension - Cote pilotante.
 * @param value - Valeur visée (mm), strictement positive.
 * @param matrices - Matrices de placement.
 * @returns La commande `SET_CONTOUR`.
 * @throws {@link ShapeError} `NOT_DRIVABLE` (rayon, deux pièces, pièce verrouillée, valeur
 * actuelle nulle) ; voir aussi `measureDimension`.
 * @internal
 */
export function scaleDimension(
  document: IShapeDocument,
  dimension: Dimension,
  value: number,
  matrices: ReadonlyMap<string, IMatrix2D>,
): ISetContourCommand {
  const { part, origin } = scaleTarget(document, dimension, matrices);
  if (part.locked) throw notDrivable(dimension, `la pièce « ${part.name} » est verrouillée`);
  const paths = [part.contour.outer, ...part.contour.holes];
  if (paths.some((path) => path.anchors.some((anchor) => anchor.locked))) {
    throw notDrivable(dimension, `la pièce « ${part.name} » a des ancres verrouillées`);
  }
  const current = dimensionValue(document, dimension, matrices);
  if (current < EPSILON) throw notDrivable(dimension, "sa valeur actuelle est nulle");
  const factor = value / current;
  return {
    type: EShapeCommandType.SET_CONTOUR,
    partId: part.id,
    contour: transformContour(part.contour, scalingMatrix(factor, factor, origin)),
  };
}
