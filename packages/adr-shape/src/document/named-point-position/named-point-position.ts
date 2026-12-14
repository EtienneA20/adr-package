import { EShapeErrorCode, ShapeError } from "../../errors";
import { findPathOfAnchor, samplePath } from "../../path";
import type { IVec2 } from "../../vector";
import type { IPart } from "../part";

/**
 * Position d'un point nommé d'une pièce, dans le repère local de la pièce.
 *
 * @param part - Pièce.
 * @param name - Nom du point.
 * @returns La position (mm).
 * @throws {@link ShapeError} `NAMED_POINT_NOT_FOUND` si la pièce n'a pas ce point ;
 * `ANCHOR_NOT_FOUND` si son ancre n'est plus dans le contour.
 * @example
 * ```ts
 * const junction = namedPointPosition(blade, "junction");
 * ```
 * @since 0.1.0
 */
export function namedPointPosition(part: IPart, name: string): IVec2 {
  const point = part.namedPoints.find((candidate) => candidate.name === name);
  if (!point) {
    throw new ShapeError(
      EShapeErrorCode.NAMED_POINT_NOT_FOUND,
      `La pièce « ${part.name} » n'a pas de point nommé « ${name} ».`,
      { partId: part.id, name },
    );
  }
  // Sur le tracé extérieur par défaut : samplePath y lève alors ANCHOR_NOT_FOUND.
  const path = findPathOfAnchor(part.contour, point.location.anchorId) ?? part.contour.outer;
  return samplePath(path, point.location).point;
}
