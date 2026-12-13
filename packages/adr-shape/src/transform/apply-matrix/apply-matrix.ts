import type { IVec2 } from "../../vector";
import type { IMatrix2D } from "../matrix-2d";

/**
 * Applique une matrice à un point (translation comprise).
 *
 * @param matrix - Transformation.
 * @param point - Point (mm).
 * @returns Le point transformé.
 * @example
 * ```ts
 * applyToPoint(translationMatrix(10, 0), vec2(1, 1)); // { x: 11, y: 1 }
 * ```
 * @since 0.1.0
 */
export function applyToPoint(matrix: IMatrix2D, point: IVec2): IVec2 {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
  };
}

/**
 * Applique une matrice à un vecteur, sans la translation.
 *
 * À utiliser pour les poignées d'ancre, relatives à leur ancre : une translation ne les
 * modifie pas.
 *
 * @param matrix - Transformation.
 * @param vector - Vecteur (mm).
 * @returns Le vecteur transformé.
 * @example
 * ```ts
 * applyToVector(translationMatrix(10, 0), vec2(1, 1)); // { x: 1, y: 1 }
 * ```
 * @since 0.1.0
 */
export function applyToVector(matrix: IMatrix2D, vector: IVec2): IVec2 {
  return {
    x: matrix.a * vector.x + matrix.c * vector.y,
    y: matrix.b * vector.x + matrix.d * vector.y,
  };
}
