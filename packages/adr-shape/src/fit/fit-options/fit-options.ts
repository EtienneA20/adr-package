import type { IIdOptions } from "../../create";

/**
 * Options de `fitPolyline`.
 *
 * @example
 * ```ts
 * const options: IFitOptions = { tolerance: 0.05, cornerAngle: Math.PI / 3, closed: true };
 * ```
 * @since 0.1.0
 */
export interface IFitOptions extends IIdOptions {
  /** Écart maximal entre les points et la courbe (mm, défaut 0,1), strictement positif. */
  readonly tolerance?: number;
  /**
   * Déviation (radians) au-delà de laquelle un point devient un coin (défaut π / 4) : entre
   * 0 (chaque point est un coin) et π (aucun coin).
   */
  readonly cornerAngle?: number;
  /** Polyligne fermée : le dernier point est relié au premier (défaut `false`). */
  readonly closed?: boolean;
}
