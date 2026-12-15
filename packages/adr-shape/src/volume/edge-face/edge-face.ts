/**
 * Faces d'une plaque touchées par un traitement de bord : la face haute (z positif), la face
 * basse, ou les deux (profil symétrique, comme une émouture des deux côtés).
 *
 * @example
 * ```ts
 * const chamfer: IEdgeTreatment = { id: "c", faces: EEdgeFace.TOP, profile };
 * ```
 * @since 0.1.0
 */
export const EEdgeFace = {
  /** Les deux faces, symétriquement. */
  BOTH: "both",
  /** Face haute seulement. */
  TOP: "top",
  /** Face basse seulement. */
  BOTTOM: "bottom",
} as const;

/** Valeur possible de {@link EEdgeFace}. */
export type EEdgeFace = (typeof EEdgeFace)[keyof typeof EEdgeFace];
