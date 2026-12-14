/**
 * Codes stables des erreurs levées par adr-shape, portés par {@link ShapeError}.
 *
 * À utiliser pour traduire ou trier une erreur dans l'application : le code ne change pas
 * d'une version à l'autre, contrairement au message (en français).
 *
 * @example
 * ```ts
 * try {
 *   pathSegment(path, "inconnue");
 * } catch (error) {
 *   if (error instanceof ShapeError && error.code === EShapeErrorCode.ANCHOR_NOT_FOUND) {
 *     // ancre supprimée entre-temps
 *   }
 * }
 * ```
 * @since 0.1.0
 */
export const EShapeErrorCode = {
  /** Argument invalide : tolérance ≤ 0, dimension ≤ 0, valeur non finie… */
  INVALID_ARGUMENT: "invalid-argument",
  /** Paramètre de courbe `t` hors de [0, 1]. */
  INVALID_PARAMETER: "invalid-parameter",
  /** Aucune ancre ne porte l'identifiant demandé. */
  ANCHOR_NOT_FOUND: "anchor-not-found",
  /** Tracé inadapté à l'opération : trop peu d'ancres, tracé ouvert attendu fermé… */
  INVALID_PATH: "invalid-path",
  /** Matrice non inversible (déterminant nul). */
  SINGULAR_MATRIX: "singular-matrix",
} as const;

/** Valeur possible de {@link EShapeErrorCode}. */
export type EShapeErrorCode = (typeof EShapeErrorCode)[keyof typeof EShapeErrorCode];
