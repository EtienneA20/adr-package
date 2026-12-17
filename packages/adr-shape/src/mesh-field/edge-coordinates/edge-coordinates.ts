import { itemAt } from "../../assert";
import type { IPolyline } from "../distance-field";
import { gridSegment, segmentParameter, SegmentGrid, type IGridSegment } from "../segment-grid";

/**
 * Marge, en paramètre de côté, avant de déclarer un pied hors d'une polyligne ouverte : un
 * point construit exactement en face d'une extrémité (coin d'une bande) reste en face malgré
 * l'arrondi de sa projection.
 */
const END_MARGIN = 1e-9;

/** Côté d'une polyligne, situé le long de celle-ci. */
interface IEdgeSegment extends IGridSegment {
  /** Abscisse curviligne du début du côté, depuis le début de sa polyligne (mm). */
  readonly start: number;
  /** Longueur du côté (mm). */
  readonly length: number;
  /** Longueur de la polyligne si elle est fermée, 0 sinon. */
  readonly period: number;
  /** Premier côté d'une polyligne ouverte : avant son début, on sort de la polyligne. */
  readonly opensStart: boolean;
  /** Dernier côté d'une polyligne ouverte : après sa fin, on sort de la polyligne. */
  readonly opensEnd: boolean;
}

/**
 * Coordonnées d'un point par rapport à des bords : distance, et abscisse curviligne de son pied
 * (point le plus proche) le long de la polyligne qui le porte.
 *
 * @internal
 */
export interface IEdgeCoordinate {
  /** Distance au bord le plus proche (mm). */
  readonly distance: number;
  /** Abscisse curviligne du pied, depuis le début de sa polyligne (mm). */
  readonly abscissa: number;
  /** Longueur de la polyligne du pied si elle est fermée (l'abscisse y est périodique), 0 sinon. */
  readonly period: number;
  /**
   * Faux si le pied est au-delà d'une extrémité d'une polyligne ouverte : le point est alors
   * dans le prolongement du bord, pas en face de lui.
   */
  readonly inside: boolean;
}

/**
 * Côtés non nuls d'une polyligne, avec leur abscisse. Un côté nul (deux points confondus) est
 * écarté : son paramètre de projection, toujours 0, ne dirait pas si l'on est avant le début.
 *
 * @param polyline - Polyligne.
 * @returns Les côtés.
 */
function edgeSegments(polyline: IPolyline): IEdgeSegment[] {
  const { points, closed } = polyline;
  const count = closed ? points.length : points.length - 1;
  const sides = Array.from({ length: Math.max(0, count) }, (_, index) =>
    gridSegment(itemAt(points, index), itemAt(points, (index + 1) % points.length)),
  ).filter(({ inverse }) => inverse > 0);
  const lengths = sides.map(({ dx, dy }) => Math.hypot(dx, dy));
  const period = closed ? lengths.reduce((sum, length) => sum + length, 0) : 0;
  let start = 0;
  return sides.map((side, index) => {
    const length = itemAt(lengths, index);
    const segment = {
      ...side,
      start,
      length,
      period,
      opensStart: !closed && index === 0,
      opensEnd: !closed && index === sides.length - 1,
    };
    start += length;
    return segment;
  });
}

/**
 * Champ des coordonnées le long de bords : pour un point à moins de `cutoff` des polylignes,
 * sa distance et l'abscisse curviligne de son pied. Sert aux bandes des motifs de surface :
 * la bande est l'ensemble des points en face du bord (`inside`) à moins de sa largeur, et ses
 * coordonnées de texture sont (abscisse, distance).
 *
 * @param polylines - Polylignes (mm).
 * @param cutoff - Distance de recherche (mm, strictement positive).
 * @returns Les coordonnées d'un point, ou `undefined` à `cutoff` et au-delà.
 * @internal
 */
export function createEdgeCoordinates(
  polylines: readonly IPolyline[],
  cutoff: number,
): (x: number, y: number) => IEdgeCoordinate | undefined {
  const grid = new SegmentGrid(polylines.flatMap(edgeSegments), cutoff);
  return (x, y) => {
    const segment = grid.nearest(x, y);
    if (segment === undefined) return undefined;
    const parameter = segmentParameter(x, y, segment);
    const outside =
      (segment.opensStart && parameter < -END_MARGIN) ||
      (segment.opensEnd && parameter > 1 + END_MARGIN);
    return {
      distance: Math.sqrt(grid.distance2),
      abscissa: segment.start + Math.min(1, Math.max(0, parameter)) * segment.length,
      period: segment.period,
      inside: !outside,
    };
  };
}
