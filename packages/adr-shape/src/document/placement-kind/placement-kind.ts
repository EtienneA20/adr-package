/**
 * Nature du placement d'une pièce dans le document.
 *
 * - `FREE` : position, rotation et miroir propres à la pièce ;
 * - `ANCHORED` : un point nommé de la pièce est accroché à un point nommé d'une autre pièce,
 *   qu'elle suit quand cette dernière bouge.
 *
 * @example
 * ```ts
 * if (part.placement.kind === EPlacementKind.ANCHORED) highlight(part.placement.targetPartId);
 * ```
 * @since 0.1.0
 */
export const EPlacementKind = {
  /** Placement libre. */
  FREE: "free",
  /** Placement ancré sur une autre pièce. */
  ANCHORED: "anchored",
} as const;

/** Valeur possible de {@link EPlacementKind}. */
export type EPlacementKind = (typeof EPlacementKind)[keyof typeof EPlacementKind];
