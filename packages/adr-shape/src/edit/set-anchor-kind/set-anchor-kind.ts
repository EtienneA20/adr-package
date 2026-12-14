import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { vec2Length, vec2Normalize, vec2Scale, vec2Sub, type IVec2 } from "../../vector";
import { locateAnchor, updateAnchor } from "../update-anchor";

/** Vecteur nul. */
const ZERO: IVec2 = { x: 0, y: 0 };

/**
 * Direction commune des poignées alignées : bissectrice entre la poignée sortante et
 * l'opposée de l'entrante, ou direction de la sortante si elles sont confondues.
 *
 * @param anchor - Ancre.
 * @returns La direction unitaire (nulle si les deux poignées sont nulles).
 */
function alignedDirection(anchor: IAnchor): IVec2 {
  const out = vec2Normalize(anchor.handleOut);
  const bisector = vec2Normalize(vec2Sub(out, vec2Normalize(anchor.handleIn)));
  return bisector.x === 0 && bisector.y === 0 ? out : bisector;
}

/**
 * Poignées d'une ancre pour un type donné.
 *
 * @param anchor - Ancre.
 * @param kind - Type visé.
 * @returns Les poignées entrante et sortante.
 */
function handlesFor(anchor: IAnchor, kind: EAnchorKind): { handleIn: IVec2; handleOut: IVec2 } {
  const lengthIn = vec2Length(anchor.handleIn);
  const lengthOut = vec2Length(anchor.handleOut);
  const direction = alignedDirection(anchor);
  switch (kind) {
    case EAnchorKind.SHARP:
      return { handleIn: ZERO, handleOut: ZERO };
    case EAnchorKind.SMOOTH:
      return {
        handleIn: vec2Scale(direction, -lengthIn),
        handleOut: vec2Scale(direction, lengthOut),
      };
    case EAnchorKind.SYMMETRIC: {
      const length = (lengthIn + lengthOut) / 2;
      return { handleIn: vec2Scale(direction, -length), handleOut: vec2Scale(direction, length) };
    }
    default:
      return { handleIn: anchor.handleIn, handleOut: anchor.handleOut };
  }
}

/**
 * Change le type d'une ancre et ajuste ses poignées : `SMOOTH` les aligne sur la bissectrice
 * (longueurs gardées), `SYMMETRIC` les aligne et leur donne leur longueur moyenne, `SHARP` les
 * annule, `CORNER` les laisse telles quelles. Les segments dont une poignée change perdent
 * leur origine d'arc.
 *
 * @param path - Tracé.
 * @param anchorId - Identifiant de l'ancre.
 * @param kind - Nouveau type.
 * @returns Le nouveau tracé.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.
 * @example
 * ```ts
 * const next = setAnchorKind(path, "a3", EAnchorKind.SMOOTH);
 * ```
 * @since 0.1.0
 */
export function setAnchorKind(path: IPath, anchorId: string, kind: EAnchorKind): IPath {
  const { index, anchor } = locateAnchor(path, anchorId);
  return updateAnchor(path, index, { ...anchor, ...handlesFor(anchor, kind), kind });
}
