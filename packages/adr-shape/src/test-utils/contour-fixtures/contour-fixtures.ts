import { createPolylinePath } from "../../create";
import type { IPath } from "../../path";
import type { IVec2 } from "../../vector";
import { sequentialIds } from "../path-arbitraries";

/**
 * Polygone fermé aux identifiants préfixés (`o0`, `o1`… pour l'extérieur, `h0`… pour un
 * trou), pour des contours de test lisibles.
 *
 * @param prefix - Préfixe des identifiants.
 * @param points - Sommets, dans l'ordre de parcours.
 * @returns Le tracé fermé.
 * @internal
 */
export function polygon(prefix: string, points: readonly IVec2[]): IPath {
  return createPolylinePath(points, { createId: sequentialIds(prefix) });
}

/**
 * Carré aligné sur les axes, dans le sens trigonométrique ou horaire.
 *
 * @param prefix - Préfixe des identifiants.
 * @param origin - Coin inférieur gauche.
 * @param size - Côté (mm).
 * @param clockwise - Parcours horaire (sens attendu d'un trou).
 * @returns Le tracé fermé.
 * @internal
 */
export function square(prefix: string, origin: IVec2, size: number, clockwise = false): IPath {
  const { x, y } = origin;
  const corners = [
    { x, y },
    { x: x + size, y },
    { x: x + size, y: y + size },
    { x, y: y + size },
  ];
  return polygon(prefix, clockwise ? corners.reverse() : corners);
}
