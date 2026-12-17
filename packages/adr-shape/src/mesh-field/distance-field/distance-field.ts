import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";
import { gridSegment, SegmentGrid, type IGridSegment } from "../segment-grid";

/**
 * Polyligne : suite de points, fermée ou non.
 *
 * @internal
 */
export interface IPolyline {
  /** Points (mm). */
  readonly points: readonly IVec2[];
  /** Fermée : un dernier côté relie le dernier point au premier. */
  readonly closed: boolean;
}

/**
 * Côtés des polylignes.
 *
 * @param polylines - Polylignes.
 * @returns Les segments.
 */
function segmentsOf(polylines: readonly IPolyline[]): IGridSegment[] {
  return polylines.flatMap(({ points, closed }) => {
    const count = closed ? points.length : points.length - 1;
    return Array.from({ length: Math.max(0, count) }, (_, index) =>
      gridSegment(itemAt(points, index), itemAt(points, (index + 1) % points.length)),
    );
  });
}

/**
 * Champ de distance à des polylignes, borné : la distance exacte d'un point au segment le plus
 * proche, ou `Infinity` à `cutoff` et au-delà (recherche par la grille de `SegmentGrid`).
 *
 * @param polylines - Polylignes (mm).
 * @param cutoff - Distance à partir de laquelle le champ vaut `Infinity` (mm, strictement positive).
 * @returns La fonction de distance.
 * @internal
 */
export function createDistanceField(
  polylines: readonly IPolyline[],
  cutoff: number,
): (x: number, y: number) => number {
  const grid = new SegmentGrid(segmentsOf(polylines), cutoff);
  return (x, y) => (grid.nearest(x, y) === undefined ? Infinity : Math.sqrt(grid.distance2));
}
