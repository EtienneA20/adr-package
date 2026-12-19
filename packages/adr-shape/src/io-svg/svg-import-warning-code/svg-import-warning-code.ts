/**
 * Codes stables des avertissements de `importSvg` : ce qui a été ignoré ou approché sans
 * empêcher la lecture. L'application les traduit ou les affiche tels quels.
 *
 * @example
 * ```ts
 * const skipped = warnings.filter(({ code }) => code === ESvgImportWarningCode.OPEN_PATH_IGNORED);
 * ```
 * @since 0.1.0
 */
export const ESvgImportWarningCode = {
  /** Élément non pris en charge (`text`, `image`, `use`, `clipPath`…), ignoré. */
  UNSUPPORTED_ELEMENT: "unsupported-element",
  /** Sous-tracé ouvert (ou `line`, `polyline`), ignoré : seul un tracé fermé fait une pièce. */
  OPEN_PATH_IGNORED: "open-path-ignored",
  /** Arc non circulaire (ellipse, ou cercle déformé), approché par des cubiques. */
  ELLIPTIC_ARC_APPROXIMATED: "elliptic-arc-approximated",
  /** Taille sans unité physique : les pixels sont convertis à `dpi` points par pouce. */
  UNKNOWN_UNIT: "unknown-unit",
  /** Feuille de style (`<style>`) ignorée : seuls les attributs de géométrie sont lus. */
  STYLE_IGNORED: "style-ignored",
  /** Forme hors des limites (`MAX_COORDINATE`) ou aux dimensions aberrantes, ignorée. */
  OUT_OF_RANGE: "out-of-range",
} as const;

/** Valeur possible de {@link ESvgImportWarningCode}. */
export type ESvgImportWarningCode =
  (typeof ESvgImportWarningCode)[keyof typeof ESvgImportWarningCode];
