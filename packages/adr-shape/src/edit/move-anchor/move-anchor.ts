import type { IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { locateAnchor, updateAnchor } from "../update-anchor";

/**
 * Déplace une ancre ; ses poignées, relatives, la suivent. Les deux segments qui la touchent
 * perdent leur origine d'arc.
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @param position - Nouvelle position (mm).
 * @returns Le nouveau tracé (les autres ancres sont partagées).
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.
 * @example
 * ```ts
 * const next = moveAnchor(path, "a2", snapped);
 * ```
 * @since 0.1.0
 */
export function moveAnchor(path: IPath, anchorId: string, position: IVec2): IPath {
  const { index, anchor } = locateAnchor(path, anchorId);
  return updateAnchor(path, index, { ...anchor, position });
}
