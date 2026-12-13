import { findAnchorIndex } from "../anchor-index";
import type { IContour, IPath } from "../path-model";

/**
 * Tracé d'un contour (extérieur ou trou) qui contient une ancre.
 *
 * À utiliser pour résoudre une position (`IPathLocation`) exprimée sur un contour entier,
 * comme celles des points nommés et des plages de bord.
 *
 * @param contour - Contour.
 * @param anchorId - Identifiant de l'ancre.
 * @returns Le tracé qui contient l'ancre, ou `undefined`.
 * @example
 * ```ts
 * const path = findPathOfAnchor(contour, range.start.anchorId);
 * ```
 * @since 0.1.0
 */
export function findPathOfAnchor(contour: IContour, anchorId: string): IPath | undefined {
  return [contour.outer, ...contour.holes].find(
    (path) => findAnchorIndex(path, anchorId) !== undefined,
  );
}
