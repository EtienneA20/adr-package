import { itemAt } from "../../assert";
import { bezierSample } from "../../bezier";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { anchorIndex, pathSegments, type IPath } from "../../path";
import { vec2Cross, vec2Dot } from "../../vector";

/**
 * Angle de déviation à une ancre, entre la tangente qui arrive et celle qui repart : 0 pour
 * une ancre lisse (continuité de tangente), π pour un demi-tour. Sert à repérer les angles
 * vifs (rayon d'outil, contrôle de fabrication).
 *
 * Calculé par `atan2(|t1 × t2|, t1 · t2)`, précis aussi près de 0 et de π (contrairement à
 * `acos`). Une poignée nulle prend la direction limite de la courbe (voir `bezierSample`).
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant d'une ancre intérieure (ou de toute ancre d'un tracé fermé).
 * @returns L'angle (radians), dans [0, π].
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas ; `INVALID_ARGUMENT`
 * si c'est une extrémité d'un tracé ouvert.
 * @example
 * ```ts
 * cornerAngle(createRectanglePath(vec2(0, 0), 10, 10), id); // π / 2
 * ```
 * @since 0.1.0
 */
export function cornerAngle(path: IPath, anchorId: string): number {
  const index = anchorIndex(path, anchorId);
  const segments = pathSegments(path);
  if (!path.closed && (index === 0 || index === path.anchors.length - 1)) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `L'ancre « ${anchorId} » est une extrémité du tracé ouvert : elle n'a pas d'angle.`,
      { anchorId },
    );
  }
  const incoming = bezierSample(itemAt(segments, index - 1), 1).tangent;
  const outgoing = bezierSample(itemAt(segments, index), 0).tangent;
  return Math.atan2(Math.abs(vec2Cross(incoming, outgoing)), vec2Dot(incoming, outgoing));
}
