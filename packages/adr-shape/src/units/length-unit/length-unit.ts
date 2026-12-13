/**
 * Unités de longueur reconnues aux frontières de la bibliothèque (affichage, import, export).
 * En interne, toute longueur est en millimètres.
 *
 * @example
 * ```ts
 * convertLength(1, ELengthUnit.INCH, ELengthUnit.MILLIMETER); // 25.4
 * ```
 * @since 0.1.0
 */
export const ELengthUnit = {
  /** Millimètre, unité interne. */
  MILLIMETER: "mm",
  /** Centimètre. */
  CENTIMETER: "cm",
  /** Mètre. */
  METER: "m",
  /** Pouce (25,4 mm). */
  INCH: "in",
  /** Point typographique (1/72 de pouce). */
  POINT: "pt",
  /** Pixel : sa taille dépend de la résolution (`dpi`). */
  PIXEL: "px",
} as const;

/** Valeur possible de {@link ELengthUnit}. */
export type ELengthUnit = (typeof ELengthUnit)[keyof typeof ELengthUnit];

/**
 * Résolution de référence pour les pixels : 96 pixels par pouce (pixel CSS).
 *
 * @example
 * ```ts
 * convertLength(96, ELengthUnit.PIXEL, ELengthUnit.INCH); // 1 (à DEFAULT_DPI)
 * ```
 * @since 0.1.0
 */
export const DEFAULT_DPI = 96;
