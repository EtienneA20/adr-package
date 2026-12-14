import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { vec2Length, vec2Normalize, vec2Scale, type IVec2 } from "../../vector";
import { EHandleSide } from "../handle-side";
import { locateAnchor, updateAnchor } from "../update-anchor";

/**
 * Poignée opposée et type de l'ancre après modification d'une poignée.
 *
 * @param anchor - Ancre d'origine.
 * @param handle - Nouvelle poignée.
 * @param opposite - Poignée opposée actuelle.
 * @returns La poignée opposée et le type à appliquer.
 */
function follow(
  anchor: IAnchor,
  handle: IVec2,
  opposite: IVec2,
): { opposite: IVec2; kind: EAnchorKind } {
  const direction = vec2Normalize(handle);
  const zero = direction.x === 0 && direction.y === 0;
  switch (anchor.kind) {
    case EAnchorKind.SMOOTH:
      return {
        opposite: zero ? opposite : vec2Scale(direction, -vec2Length(opposite)),
        kind: anchor.kind,
      };
    case EAnchorKind.SYMMETRIC:
      return { opposite: vec2Scale(handle, -1), kind: anchor.kind };
    case EAnchorKind.SHARP:
      return { opposite, kind: zero ? anchor.kind : EAnchorKind.CORNER };
    default:
      return { opposite, kind: anchor.kind };
  }
}

/**
 * Modifie une poignée en respectant le type de l'ancre : `SMOOTH` reporte la direction
 * opposée sur l'autre poignée (longueur gardée), `SYMMETRIC` reporte direction et longueur,
 * `CORNER` ne touche que cette poignée, et `SHARP` passe en `CORNER` dès qu'une poignée n'est
 * plus nulle. Les segments dont une poignée change perdent leur origine d'arc.
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @param side - Poignée modifiée.
 * @param handle - Nouvelle poignée, relative à l'ancre (mm).
 * @returns Le nouveau tracé.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.
 * @example
 * ```ts
 * const next = setHandle(path, "a1", EHandleSide.OUT, vec2Sub(pointer, anchor.position));
 * ```
 * @since 0.1.0
 */
export function setHandle(path: IPath, anchorId: string, side: EHandleSide, handle: IVec2): IPath {
  const { index, anchor } = locateAnchor(path, anchorId);
  const incoming = side === EHandleSide.IN;
  const { opposite, kind } = follow(anchor, handle, incoming ? anchor.handleOut : anchor.handleIn);
  const next = incoming
    ? { ...anchor, handleIn: handle, handleOut: opposite, kind }
    : { ...anchor, handleIn: opposite, handleOut: handle, kind };
  return updateAnchor(path, index, next);
}
