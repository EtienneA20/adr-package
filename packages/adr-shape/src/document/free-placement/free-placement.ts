import { vec2, type IVec2 } from "../../vector";
import type { IFreePlacement } from "../placement";
import { EPlacementKind } from "../placement-kind";

/**
 * Crée un placement libre.
 *
 * @param position - Position de l'origine locale (mm, défaut : origine du document).
 * @param rotation - Rotation (radians, défaut 0).
 * @param mirrored - Pièce retournée (défaut `false`).
 * @returns Le placement.
 * @example
 * ```ts
 * createPart(contour, { placement: freePlacement(vec2(150, 0), Math.PI / 2) });
 * ```
 * @since 0.1.0
 */
export function freePlacement(
  position: IVec2 = vec2(0, 0),
  rotation = 0,
  mirrored = false,
): IFreePlacement {
  return { kind: EPlacementKind.FREE, position, rotation, mirrored };
}
