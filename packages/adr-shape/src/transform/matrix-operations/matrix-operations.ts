import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IMatrix2D } from "../matrix-2d";

/**
 * Compose deux transformations : le résultat applique `m2`, puis `m1`.
 *
 * @param m1 - Transformation appliquée en second.
 * @param m2 - Transformation appliquée en premier.
 * @returns La matrice `m1 × m2`.
 * @example
 * ```ts
 * // Tourner de 90° autour de l'origine, puis translater de 10 mm en x :
 * multiplyMatrices(translationMatrix(10, 0), rotationMatrix(Math.PI / 2));
 * ```
 * @since 0.1.0
 */
export function multiplyMatrices(m1: IMatrix2D, m2: IMatrix2D): IMatrix2D {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f,
  };
}

/**
 * Inverse une transformation (pour revenir du repère transformé au repère d'origine).
 *
 * @param matrix - Transformation à inverser.
 * @returns La matrice inverse.
 * @throws {@link ShapeError} `SINGULAR_MATRIX` si la matrice n'est pas inversible (échelle
 * nulle sur un axe), ou si un coefficient n'est pas fini.
 * @example
 * ```ts
 * const back = invertMatrix(rotationMatrix(0.3));
 * applyToPoint(back, applyToPoint(rotationMatrix(0.3), p)); // ≈ p
 * ```
 * @since 0.1.0
 */
export function invertMatrix(matrix: IMatrix2D): IMatrix2D {
  const { a, b, c, d, e, f } = matrix;
  const determinant = a * d - b * c;
  if (determinant === 0 || !Number.isFinite(determinant)) {
    throw new ShapeError(
      EShapeErrorCode.SINGULAR_MATRIX,
      "La matrice n'est pas inversible (déterminant nul ou non fini).",
      { determinant },
    );
  }
  return {
    a: d / determinant,
    b: -b / determinant,
    c: -c / determinant,
    d: a / determinant,
    e: (c * f - d * e) / determinant,
    f: (b * e - a * f) / determinant,
  };
}

/**
 * Indique si une transformation inverse l'orientation (symétrie, échelle négative sur un
 * axe) : un contour parcouru dans le sens trigonométrique devient horaire.
 *
 * @param matrix - Transformation.
 * @returns `true` si le déterminant est négatif.
 * @example
 * ```ts
 * isMirroring(scalingMatrix(-1, 1)); // true
 * isMirroring(rotationMatrix(Math.PI)); // false
 * ```
 * @since 0.1.0
 */
export function isMirroring(matrix: IMatrix2D): boolean {
  return matrix.a * matrix.d - matrix.b * matrix.c < 0;
}
