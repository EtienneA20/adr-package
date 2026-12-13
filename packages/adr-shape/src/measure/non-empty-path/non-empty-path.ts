import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IAnchor, IPath } from "../../path";

/**
 * Vérifie qu'un tracé a au moins une ancre, condition des mesures de position (boîte,
 * étendue, point le plus proche).
 *
 * @param path - Tracé.
 * @returns Les ancres du tracé, non vides.
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé n'a aucune ancre.
 * @internal
 */
export function nonEmptyAnchors(path: IPath): readonly [IAnchor, ...IAnchor[]] {
  const [first, ...rest] = path.anchors;
  if (!first) {
    throw new ShapeError(EShapeErrorCode.INVALID_PATH, "Le tracé n'a aucune ancre.");
  }
  return [first, ...rest];
}
