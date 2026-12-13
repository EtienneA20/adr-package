/**
 * Options des mesures approchées (longueur, point le plus proche).
 *
 * @example
 * ```ts
 * pathLength(path, { precision: 1e-6 });
 * ```
 * @since 0.1.0
 */
export interface IPrecisionOptions {
  /** Erreur absolue maximale visée (mm, défaut `DEFAULT_PRECISION`), strictement positive. */
  readonly precision?: number;
}
