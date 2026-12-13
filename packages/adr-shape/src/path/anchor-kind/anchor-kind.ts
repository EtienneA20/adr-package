/**
 * Type d'une ancre : contrainte appliquée à ses poignées pendant l'édition (`setHandle`,
 * `setAnchorKind`).
 *
 * @example
 * ```ts
 * createAnchor(vec2(0, 0), { kind: EAnchorKind.SMOOTH, handleIn: vec2(-5, 0), handleOut: vec2(8, 0) });
 * ```
 * @since 0.1.0
 */
export const EAnchorKind = {
  /** Poignées indépendantes : coin entre deux courbes. */
  CORNER: "corner",
  /** Poignées alignées (tangente continue), longueurs libres. */
  SMOOTH: "smooth",
  /** Poignées alignées et de même longueur. */
  SYMMETRIC: "symmetric",
  /** Sans poignées : coin vif entre deux droites. */
  SHARP: "sharp",
} as const;

/** Valeur possible de {@link EAnchorKind}. */
export type EAnchorKind = (typeof EAnchorKind)[keyof typeof EAnchorKind];
