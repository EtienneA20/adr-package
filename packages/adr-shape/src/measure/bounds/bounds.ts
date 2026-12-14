/**
 * Boîte englobante alignée sur les axes (mm).
 *
 * @example
 * ```ts
 * const { minX, maxX } = pathBounds(path);
 * const width = maxX - minX;
 * ```
 * @since 0.1.0
 */
export interface IBounds {
  /** Abscisse minimale. */
  readonly minX: number;
  /** Ordonnée minimale. */
  readonly minY: number;
  /** Abscisse maximale. */
  readonly maxX: number;
  /** Ordonnée maximale. */
  readonly maxY: number;
}

/**
 * Étendue d'un tracé le long d'une direction : projections minimale et maximale de ses
 * points sur cette direction, et leur écart.
 *
 * @example
 * ```ts
 * const { size } = measureExtent(path, vec2(1, 1));
 * ```
 * @since 0.1.0
 */
export interface IExtent {
  /** Projection minimale (mm, depuis l'origine du repère). */
  readonly min: number;
  /** Projection maximale (mm). */
  readonly max: number;
  /** Largeur dans cette direction : `max - min` (mm). */
  readonly size: number;
}
