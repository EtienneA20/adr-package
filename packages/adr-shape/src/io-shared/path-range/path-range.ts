import type { IPath } from "../../path";
import { MAX_COORDINATE } from "../../units";
import type { IVec2 } from "../../vector";

/**
 * Indique si les deux composantes d'un vecteur sont finies et dans les limites des fichiers lus.
 *
 * @param vector - Point ou poignée (mm).
 * @param limit - Plus grande valeur absolue acceptée.
 * @returns `true` dans les limites.
 * @internal
 */
export function isWithin({ x, y }: IVec2, limit: number): boolean {
  // Comparaison positive : elle écarte aussi `NaN`.
  return Math.abs(x) <= limit && Math.abs(y) <= limit;
}

/**
 * Indique si un tracé lu dans un fichier reste dans les limites (`MAX_COORDINATE`), poignées
 * comprises.
 *
 * @param path - Tracé, en millimètres.
 * @returns `true` dans les limites.
 * @internal
 */
export function isPathWithinRange(path: IPath): boolean {
  return path.anchors.every(
    ({ position, handleIn, handleOut }) =>
      isWithin(position, MAX_COORDINATE) &&
      isWithin(handleIn, MAX_COORDINATE) &&
      isWithin(handleOut, MAX_COORDINATE),
  );
}
