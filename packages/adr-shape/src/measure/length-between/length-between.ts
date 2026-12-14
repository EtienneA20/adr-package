import { assertPositive, itemAt } from "../../assert";
import { bezierSlice } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import {
  findPathOfAnchor,
  pathSegments,
  resolveLocation,
  type IContour,
  type IEdgeRange,
  type IPath,
  type IPathLocation,
  type IResolvedLocation,
} from "../../path";
import { DEFAULT_PRECISION } from "../../units";
import { bezierLength } from "../bezier-length";
import type { IPrecisionOptions } from "../precision-options";

/** Portion `[t0, t1]` du segment d'index `index`. */
type Piece = readonly [index: number, t0: number, t1: number];

/**
 * Portions de segments parcourues de `from` à `to` dans le sens du tracé, en passant par la
 * fermeture si `to` précède `from` (tracé fermé).
 *
 * @param from - Position de départ résolue.
 * @param to - Position d'arrivée résolue.
 * @param count - Nombre de segments du tracé.
 * @returns Les portions, dans l'ordre de parcours.
 */
function piecesBetween(from: IResolvedLocation, to: IResolvedLocation, count: number): Piece[] {
  if (from.index === to.index && to.t >= from.t) return [[from.index, from.t, to.t]];
  const pieces: Piece[] = [[from.index, from.t, 1]];
  for (let index = (from.index + 1) % count; index !== to.index; index = (index + 1) % count) {
    pieces.push([index, 0, 1]);
  }
  pieces.push([to.index, 0, to.t]);
  return pieces;
}

/**
 * Longueur parcourue sur un tracé de `from` à `to`, dans le sens du tracé, à `precision`
 * près. Sur un tracé fermé, si `to` précède `from`, le parcours passe par la fermeture.
 *
 * @param path - Tracé.
 * @param from - Position de départ.
 * @param to - Position d'arrivée.
 * @param options - Précision visée.
 * @returns La longueur (mm) ; 0 si les deux positions sont confondues.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si `to` précède `from` sur un tracé ouvert,
 * ou si la précision n'est pas strictement positive ; voir aussi {@link resolveLocation}.
 * @example
 * ```ts
 * lengthBetween(path, { anchorId: "a0", t: 0 }, { anchorId: "a2", t: 0.5 });
 * ```
 * @since 0.1.0
 */
export function lengthBetween(
  path: IPath,
  from: IPathLocation,
  to: IPathLocation,
  options: IPrecisionOptions = {},
): number {
  const precision = options.precision ?? DEFAULT_PRECISION;
  assertPositive(precision, "precision");
  const start = resolveLocation(path, from);
  const end = resolveLocation(path, to);
  const backwards = end.index < start.index || (end.index === start.index && end.t < start.t);
  if (backwards && !path.closed) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Sur un tracé ouvert, la position d'arrivée doit suivre la position de départ.",
      { from: { ...from }, to: { ...to } },
    );
  }
  const segments = pathSegments(path);
  const pieces = piecesBetween(start, end, segments.length);
  const share = { precision: precision / pieces.length };
  return pieces.reduce(
    (sum, [index, t0, t1]) =>
      sum + bezierLength(bezierSlice(itemAt(segments, index), t0, t1), share),
    0,
  );
}

/**
 * Longueur d'une plage de bord nommée d'un contour (voir `IEdgeRange`), à `precision` près.
 *
 * @param contour - Contour qui porte la plage.
 * @param range - Plage : ses deux extrémités sont sur le même tracé du contour.
 * @param options - Précision visée.
 * @returns La longueur (mm).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si une extrémité désigne une ancre absente du
 * contour ; `INVALID_ARGUMENT` si les extrémités sont sur deux tracés différents ; voir aussi
 * {@link lengthBetween}.
 * @example
 * ```ts
 * const range = { name: "tranchant", start: { anchorId: "a1", t: 0 }, end: { anchorId: "a4", t: 0 } };
 * edgeRangeLength(contour, range);
 * ```
 * @since 0.1.0
 */
export function edgeRangeLength(
  contour: IContour,
  range: IEdgeRange,
  options: IPrecisionOptions = {},
): number {
  const path = findPathOfAnchor(contour, range.start.anchorId);
  const endPath = findPathOfAnchor(contour, range.end.anchorId);
  if (!path || !endPath) {
    const anchorId = path ? range.end.anchorId : range.start.anchorId;
    throw new ShapeError(
      EShapeErrorCode.ANCHOR_NOT_FOUND,
      `Aucune ancre du contour ne porte l'identifiant « ${anchorId} ».`,
      {
        anchorId,
        range: range.name,
      },
    );
  }
  if (path !== endPath) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Les extrémités de la plage « ${range.name} » sont sur deux tracés différents.`,
      { range: range.name },
    );
  }
  return lengthBetween(path, range.start, range.end, options);
}
