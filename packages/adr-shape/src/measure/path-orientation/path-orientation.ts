import type { IPath } from "../../path";
import { EPSILON } from "../../units";
import { EOrientation } from "../orientation";
import { signedArea } from "../signed-area";

/**
 * Sens de parcours d'un tracé fermé, d'après le signe de son aire signée exacte.
 *
 * @param path - Tracé fermé.
 * @returns `COUNTERCLOCKWISE`, `CLOCKWISE`, ou `DEGENERATE` si l'aire est nulle à `EPSILON`
 *   près (tracé plat ou en huit symétrique).
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé est ouvert.
 * @example
 * ```ts
 * pathOrientation(createRectanglePath(vec2(0, 0), 10, 10)); // EOrientation.COUNTERCLOCKWISE
 * ```
 * @since 0.1.0
 */
export function pathOrientation(path: IPath): EOrientation {
  const area = signedArea(path);
  if (area > EPSILON) return EOrientation.COUNTERCLOCKWISE;
  if (area < -EPSILON) return EOrientation.CLOCKWISE;
  return EOrientation.DEGENERATE;
}
