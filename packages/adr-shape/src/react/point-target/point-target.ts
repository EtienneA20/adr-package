import type { IShapeDocument, PointRef } from "../../document";
import { createSnapIndex, ESnapKind, type ISnapTarget } from "../../snap";
import { type IVec2, vec2Distance } from "../../vector";

/**
 * Point repérable d'une pièce (ancre ou point nommé), cible d'une cote.
 *
 * @internal
 */
export interface IPointTarget {
  /** Référence stable du point. */
  readonly ref: PointRef;
  /** Position dans le document (mm). */
  readonly position: IVec2;
}

/**
 * Point repérable d'une cible d'aimantation : une ancre (au début de son segment) ou un point
 * nommé ; aucun pour les autres cibles.
 *
 * @param target - Cible.
 * @returns Le point, dans un tableau de zéro ou un élément.
 */
function pointTargetOf(target: ISnapTarget): IPointTarget[] {
  const { partId, position, name, anchorId } = target;
  if (target.kind === ESnapKind.NAMED_POINT && name !== undefined) {
    return [{ ref: { partId, namedPoint: name }, position }];
  }
  if (target.kind === ESnapKind.ANCHOR && anchorId !== undefined) {
    return [{ ref: { partId, location: { anchorId, t: 0 } }, position }];
  }
  return [];
}

/**
 * Point repérable le plus proche (ancre ou point nommé) à moins de `tolerance`.
 *
 * @param document - Document.
 * @param point - Point visé (mm).
 * @param tolerance - Distance maximale (mm).
 * @returns Le point, ou `undefined`.
 * @internal
 */
export function pointTargetAt(
  document: IShapeDocument,
  point: IVec2,
  tolerance: number,
): IPointTarget | undefined {
  return createSnapIndex(document)
    .targets.flatMap(pointTargetOf)
    .map((target) => ({ target, distance: vec2Distance(target.position, point) }))
    .filter(({ distance }) => distance <= tolerance)
    .sort((a, b) => a.distance - b.distance)[0]?.target;
}
