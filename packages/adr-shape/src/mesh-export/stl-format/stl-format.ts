/**
 * Encodage d'un fichier STL : binaire (compact, le plus répandu) ou texte ASCII (lisible).
 *
 * @example
 * ```ts
 * const text = exportStl(mesh, { format: EStlFormat.ASCII });
 * ```
 * @since 0.1.0
 */
export const EStlFormat = {
  /** STL binaire : 50 octets par triangle. */
  BINARY: "binary",
  /** STL ASCII : `solid` … `endsolid`. */
  ASCII: "ascii",
} as const;

/** Valeur possible de {@link EStlFormat}. */
export type EStlFormat = (typeof EStlFormat)[keyof typeof EStlFormat];
