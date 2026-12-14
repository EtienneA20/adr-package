import {
  type Dimension,
  EDimensionKind,
  findPart,
  type IPart,
  type IShapeDocument,
} from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { edgeRangeLength, pathBounds } from "../../measure";
import type { IEdgeRange } from "../../path";
import type { IMatrix2D } from "../../transform";
import { vec2Distance } from "../../vector";
import { pointRefSample } from "../point-ref-sample";
import { radiusCenter } from "../radius-center";

/**
 * Plage de bord d'une pièce, par nom.
 *
 * @param part - Pièce.
 * @param name - Nom de la plage.
 * @returns La plage.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la pièce n'a pas cette plage.
 * @internal
 */
export function findEdgeRange(part: IPart, name: string): IEdgeRange {
  const range = part.edgeRanges.find((candidate) => candidate.name === name);
  if (!range) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `La pièce « ${part.name} » n'a pas de plage de bord « ${name} ».`,
      { partId: part.id, edgeRange: name },
    );
  }
  return range;
}

/**
 * Valeur d'une cote (mm), les matrices de placement étant déjà résolues. Les placements sont
 * des isométries : une longueur se mesure indifféremment dans le repère de la pièce ou dans
 * celui du document.
 *
 * @param document - Document.
 * @param dimension - Cote.
 * @param matrices - Matrices de placement (`resolvePlacements`).
 * @returns La valeur ; `Infinity` pour un rayon sur une portion droite.
 * @throws {@link ShapeError} Voir `measureDimension`.
 * @internal
 */
export function dimensionValue(
  document: IShapeDocument,
  dimension: Dimension,
  matrices: ReadonlyMap<string, IMatrix2D>,
): number {
  switch (dimension.kind) {
    case EDimensionKind.DISTANCE: {
      const from = pointRefSample(document, dimension.from, matrices).world;
      const to = pointRefSample(document, dimension.to, matrices).world;
      if (dimension.axis === undefined) return vec2Distance(from, to);
      return dimension.axis === EAxis.X ? Math.abs(to.x - from.x) : Math.abs(to.y - from.y);
    }
    case EDimensionKind.EDGE_LENGTH: {
      const part = findPart(document, dimension.partId);
      return edgeRangeLength(part.contour, findEdgeRange(part, dimension.edgeRange));
    }
    case EDimensionKind.EXTENT: {
      const bounds = pathBounds(findPart(document, dimension.partId).contour.outer);
      return dimension.axis === EAxis.X ? bounds.maxX - bounds.minX : bounds.maxY - bounds.minY;
    }
    case EDimensionKind.RADIUS:
      return radiusCenter(pointRefSample(document, dimension.at, matrices)).radius;
  }
}
