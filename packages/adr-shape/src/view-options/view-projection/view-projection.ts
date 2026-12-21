/**
 * Projections de `ShapeViewer`.
 *
 * @example
 * ```tsx
 * <ShapeViewer document={document} projection={EViewProjection.ORTHOGRAPHIC} />;
 * ```
 * @since 0.2.0
 */
export const EViewProjection = {
  /** Perspective : ce que voit l'œil, les parties lointaines paraissent plus petites. */
  PERSPECTIVE: "perspective",
  /** Orthographique : parallèles conservées, comme sur un plan (comparer des dimensions). */
  ORTHOGRAPHIC: "orthographic",
} as const;

/** Valeur possible de {@link EViewProjection}. */
export type EViewProjection = (typeof EViewProjection)[keyof typeof EViewProjection];
