/**
 * Version du format DXF écrit par `exportDxf`. R12 (AC1009) est lu par tous les logiciels de
 * découpe : courbes de Bézier aplaties en polylignes. R2000 (AC1015) garde les courbes en
 * SPLINE exactes, pour les logiciels de CAO récents.
 *
 * @example
 * ```ts
 * const dxf = exportDxf(document, { version: EDxfVersion.R2000 });
 * ```
 * @since 0.1.0
 */
export const EDxfVersion = {
  /** AutoCAD R12 (AC1009) : polylignes à renflements, cercles. */
  R12: "R12",
  /** AutoCAD 2000 (AC1015) : polylignes légères, cercles, splines. */
  R2000: "R2000",
} as const;

/** Valeur possible de {@link EDxfVersion}. */
export type EDxfVersion = (typeof EDxfVersion)[keyof typeof EDxfVersion];
