import type { IVec2 } from "../../vector";

/**
 * Flèche d'une ligne de cote.
 *
 * @example
 * ```ts
 * const arrow: IDimensionArrow = { tip: vec2(0, 5), direction: vec2(-1, 0) };
 * ```
 * @since 0.1.0
 */
export interface IDimensionArrow {
  /** Pointe de la flèche (mm, repère du document). */
  readonly tip: IVec2;
  /** Direction unitaire vers laquelle pointe la flèche. */
  readonly direction: IVec2;
}

/**
 * Géométrie à dessiner d'une cote, dans le repère du document : partagée par le canevas et
 * l'export SVG pour qu'ils dessinent la même chose.
 *
 * @example
 * ```ts
 * const { line, arrows, textPosition, textAngle, value } = dimensionGeometry(document, dimension);
 * ```
 * @since 0.1.0
 */
export interface IDimensionGeometry {
  /** Valeur de la cote (mm) ; `Infinity` pour un rayon sur une portion droite. */
  readonly value: number;
  /** Lignes d'attache, des points mesurés vers la ligne de cote (aucune pour un rayon). */
  readonly extensionLines: readonly (readonly [IVec2, IVec2])[];
  /** Ligne de cote. */
  readonly line: readonly [IVec2, IVec2];
  /** Flèches aux extrémités de la ligne de cote. */
  readonly arrows: readonly IDimensionArrow[];
  /** Centre du cercle, pour un rayon hors portion droite. */
  readonly center?: IVec2;
  /** Position du centre du texte. */
  readonly textPosition: IVec2;
  /** Angle du texte (radians, repère du document), dans ]-π/2, π/2] pour rester lisible. */
  readonly textAngle: number;
}
