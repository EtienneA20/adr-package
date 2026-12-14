/**
 * Options de `exportSvg`.
 *
 * @example
 * ```ts
 * const options: ISvgExportOptions = { partIds: [plate.id], margin: 5, strokeWidth: 0.05 };
 * ```
 * @since 0.1.0
 */
export interface ISvgExportOptions {
  /** Pièces exportées, dans l'ordre du document (défaut : toutes). */
  readonly partIds?: readonly string[];
  /** Décimales des coordonnées, entier de 0 à 15 (défaut : 3, le micromètre). */
  readonly decimals?: number;
  /** Marge autour de la boîte englobante (mm, défaut : 0). */
  readonly margin?: number;
  /** Couleur du trait (défaut : `#000`). */
  readonly stroke?: string;
  /** Épaisseur du trait (mm, défaut : 0,1, le trait « filaire » des découpeuses). */
  readonly strokeWidth?: number;
  /** Remplissage (défaut : `none`). */
  readonly fill?: string;
  /**
   * Exporter les cotes dont toutes les pièces sont exportées (défaut `false`) : groupe séparé
   * au-dessus des pièces, compté dans la boîte englobante.
   */
  readonly dimensions?: boolean;
  /** Taille du texte des cotes (mm, défaut 3,5). */
  readonly dimensionFontSize?: number;
}
