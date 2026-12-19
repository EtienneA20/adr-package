/**
 * Code stable d'un avertissement de l'import DXF : ce qui a été ignoré ou approché.
 *
 * @example
 * ```ts
 * const skipped = warnings.filter(({ code }) => code === EDxfImportWarningCode.OPEN_CHAIN_IGNORED);
 * ```
 * @since 0.1.0
 */
export const EDxfImportWarningCode = {
  /** Entité non géométrique ou non gérée (texte, cote, hachure, solide 3D…), ignorée. */
  UNSUPPORTED_ENTITY: "unsupported-entity",
  /** Insertion de bloc (INSERT), ignorée : exploser les blocs avant l'export. */
  BLOCK_IGNORED: "block-ignored",
  /** Suite d'entités qui ne se referme pas, ignorée : seules les formes fermées font des pièces. */
  OPEN_CHAIN_IGNORED: "open-chain-ignored",
  /** Ellipse approchée par des courbes de Bézier. */
  ELLIPSE_APPROXIMATED: "ellipse-approximated",
  /** Spline rationnelle ou définie par ses points de passage, approchée. */
  SPLINE_APPROXIMATED: "spline-approximated",
  /** Unité absente ou inconnue : coordonnées lues dans l'unité de l'option `unit`. */
  UNKNOWN_UNIT: "unknown-unit",
  /** Entité hors des limites (`MAX_COORDINATE`) ou aux valeurs aberrantes, ignorée. */
  OUT_OF_RANGE: "out-of-range",
} as const;

/** Valeur possible de {@link EDxfImportWarningCode}. */
export type EDxfImportWarningCode =
  (typeof EDxfImportWarningCode)[keyof typeof EDxfImportWarningCode];
