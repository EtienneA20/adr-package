/**
 * Convertit un angle de degrés en radians (unité interne des angles).
 *
 * @param degrees - Angle en degrés.
 * @returns L'angle en radians.
 * @example
 * ```ts
 * degreesToRadians(180); // Math.PI
 * ```
 * @since 0.1.0
 */
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Convertit un angle de radians en degrés (affichage, saisie).
 *
 * @param radians - Angle en radians.
 * @returns L'angle en degrés.
 * @example
 * ```ts
 * radiansToDegrees(Math.PI / 2); // 90
 * ```
 * @since 0.1.0
 */
export function radiansToDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}
