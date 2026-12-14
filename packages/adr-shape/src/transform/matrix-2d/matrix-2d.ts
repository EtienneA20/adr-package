/**
 * Matrice affine 2D, convention SVG / Canvas : `x' = a·x + c·y + e`, `y' = b·x + d·y + f`.
 *
 * Décrit toute combinaison de translation, rotation, mise à l'échelle et symétrie. Se compose
 * avec {@link multiplyMatrices} et s'applique avec {@link applyToPoint}.
 *
 * @example
 * ```ts
 * const shift: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 10, f: 0 }; // translation de 10 mm
 * ```
 * @since 0.1.0
 */
export interface IMatrix2D {
  /** Coefficient x → x. */
  readonly a: number;
  /** Coefficient x → y. */
  readonly b: number;
  /** Coefficient y → x. */
  readonly c: number;
  /** Coefficient y → y. */
  readonly d: number;
  /** Translation en x (mm). */
  readonly e: number;
  /** Translation en y (mm). */
  readonly f: number;
}

/**
 * Matrice identité : ne transforme rien.
 *
 * @example
 * ```ts
 * multiplyMatrices(IDENTITY_MATRIX, m); // égale à m
 * ```
 * @since 0.1.0
 */
export const IDENTITY_MATRIX: IMatrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
