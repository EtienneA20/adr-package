import { itemAt } from "../../assert";
import { EAnchorKind, type IPath } from "../../path";
import { vec2Scale, vec2Sub } from "../../vector";
import { locateAnchor, updateAnchor } from "../update-anchor";

/**
 * Lisse des ancres : poignées de type Catmull-Rom, parallèles à la corde entre les ancres
 * voisines et longues du sixième de cette corde (conversion classique d'une spline de
 * Catmull-Rom uniforme en Bézier) ; les ancres passent en `SMOOTH`. Une extrémité de tracé
 * ouvert prend sa propre position à la place de la voisine absente.
 *
 * @param path - Tracé.
 * @param anchorIds - Identifiants des ancres à lisser.
 * @returns Le nouveau tracé.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si une ancre n'existe pas.
 * @example
 * ```ts
 * const next = smoothAnchors(path, selection);
 * ```
 * @since 0.1.0
 */
export function smoothAnchors(path: IPath, anchorIds: readonly string[]): IPath {
  const count = path.anchors.length;
  return anchorIds.reduce((current, anchorId) => {
    const { index, anchor } = locateAnchor(current, anchorId);
    const neighbour = (offset: number) => {
      const rank = index + offset;
      const inside = path.closed || (rank >= 0 && rank < count);
      return inside ? itemAt(current.anchors, (rank + count) % count).position : anchor.position;
    };
    const handleOut = vec2Scale(vec2Sub(neighbour(1), neighbour(-1)), 1 / 6);
    const handleIn = vec2Scale(handleOut, -1);
    return updateAnchor(current, index, {
      ...anchor,
      handleIn,
      handleOut,
      kind: EAnchorKind.SMOOTH,
    });
  }, path);
}
