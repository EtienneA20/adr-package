import { assertArgument, assertFinite, assertPositive } from "../../assert";
import type { IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { createPolylinePath } from "../create-polyline-path";
import type { IIdOptions } from "../id-options";

/**
 * Options de `createRegularPolygonPath`.
 *
 * @example
 * ```ts
 * const options: ICreateRegularPolygonPathOptions = { rotation: 0 }; // un sommet à droite
 * ```
 * @since 0.2.0
 */
export interface ICreateRegularPolygonPathOptions extends IIdOptions {
  /** Direction du premier sommet vu du centre (radians, défaut π/2 : vers le haut). */
  readonly rotation?: number;
}

/**
 * Crée un polygone régulier fermé (triangle, hexagone d'un écrou…), parcouru dans le sens
 * trigonométrique.
 *
 * @param center - Centre (mm).
 * @param radius - Rayon du cercle qui passe par les sommets (mm).
 * @param sides - Nombre de côtés, au moins 3.
 * @param options - Orientation et générateur d'identifiants.
 * @returns Le tracé fermé, une ancre par sommet.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le rayon n'est pas strictement positif, si le
 * nombre de côtés n'est pas un entier d'au moins 3 ou si une valeur n'est pas finie.
 * @example
 * ```ts
 * const nut = createRegularPolygonPath(vec2(0, 0), 7.5, 6); // hexagone
 * ```
 * @since 0.2.0
 */
export function createRegularPolygonPath(
  center: IVec2,
  radius: number,
  sides: number,
  options: ICreateRegularPolygonPathOptions = {},
): IPath {
  const { rotation = Math.PI / 2, createId } = options;
  assertPositive(radius, "radius");
  assertArgument(Number.isInteger(sides) && sides >= 3, "sides", sides, "un entier d'au moins 3");
  assertFinite(rotation, "rotation");
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = rotation + (2 * Math.PI * index) / sides;
    return {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
  });
  return createPolylinePath(points, { createId });
}
