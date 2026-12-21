import { assertPositive } from "../../assert";
import { bezierPoint } from "../../bezier";
import { createPolylinePath, type IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IPath } from "../../path";
import type { IEditResult } from "../edit-result";
import { cornerAt, parameterAtDistance, replaceCorner } from "../replace-corner";

/**
 * Coupe un coin par une droite (chanfrein), entre les deux points du tracé situés à une même
 * distance du coin.
 *
 * @param path - Tracé.
 * @param anchorId - Ancre du coin.
 * @param distance - Distance du coin à chaque extrémité du chanfrein (mm).
 * @param options - Générateur des identifiants des ancres créées.
 * @returns Le nouveau tracé et le report des positions (celles de la partie coupée vont au
 * point le plus proche du chanfrein).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT` si
 * la distance n'est pas strictement positive, si elle dépasse un des côtés, ou si l'ancre n'est
 * pas un coin.
 * @example
 * ```ts
 * const { path: next } = chamferCorner(path, cornerId, 2);
 * ```
 * @since 0.2.0
 */
export function chamferCorner(
  path: IPath,
  anchorId: string,
  distance: number,
  options: IIdOptions = {},
): IEditResult {
  assertPositive(distance, "distance");
  const { incoming, outgoing } = cornerAt(path, anchorId);
  const { p0, p1, p2, p3 } = incoming;
  const fromCorner = parameterAtDistance({ p0: p3, p1: p2, p2: p1, p3: p0 }, distance);
  const toEnd = parameterAtDistance(outgoing, distance);
  if (fromCorner === undefined || toEnd === undefined) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Le chanfrein est trop grand pour ce coin : il dépasse un des côtés.",
      { anchorId, distance },
    );
  }
  const cuts = { incoming: 1 - fromCorner, outgoing: toEnd };
  const bridge = createPolylinePath(
    [bezierPoint(incoming, cuts.incoming), bezierPoint(outgoing, cuts.outgoing)],
    { closed: false },
  );
  return replaceCorner(path, anchorId, { ...cuts, bridge }, options);
}
