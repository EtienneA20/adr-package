/**
 * Nature du volume d'une pièce.
 *
 * - `EXTRUSION` : plaque d'épaisseur constante, bords éventuellement travaillés ;
 * - `LOFT` : volume interpolé entre des sections transversales placées le long d'un axe.
 *
 * @example
 * ```ts
 * if (part.volume?.kind === EVolumeKind.LOFT) showSections(part.volume.sections);
 * ```
 * @since 0.1.0
 */
export const EVolumeKind = {
  /** Plaque d'épaisseur constante. */
  EXTRUSION: "extrusion",
  /** Sections interpolées le long d'un axe. */
  LOFT: "loft",
} as const;

/** Valeur possible de {@link EVolumeKind}. */
export type EVolumeKind = (typeof EVolumeKind)[keyof typeof EVolumeKind];
