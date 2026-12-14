/**
 * Types d'aimantation, dans l'ordre de priorité par défaut : une cible ponctuelle (ancre,
 * point nommé, milieu de segment) l'emporte sur un alignement, une direction ou la grille.
 *
 * @example
 * ```ts
 * snapPoint(pointer, index, { radius: 1, kinds: [ESnapKind.ANCHOR, ESnapKind.GRID] });
 * ```
 * @since 0.1.0
 */
export const ESnapKind = {
  /** Ancre d'une pièce. */
  ANCHOR: "anchor",
  /** Point nommé d'une pièce. */
  NAMED_POINT: "named-point",
  /** Milieu d'un segment (à mi-longueur). */
  MIDPOINT: "midpoint",
  /** Même abscisse ou même ordonnée qu'une ancre ou qu'un point nommé. */
  ALIGNMENT: "alignment",
  /** Direction multiple d'un pas d'angle depuis le point de départ du geste. */
  ANGLE: "angle",
  /** Lignes de la grille du document (subdivisions comprises). */
  GRID: "grid",
} as const;

/** Valeur possible de {@link ESnapKind}. */
export type ESnapKind = (typeof ESnapKind)[keyof typeof ESnapKind];

/**
 * Ordre de priorité par défaut des types d'aimantation (celui de {@link ESnapKind}).
 *
 * @example
 * ```ts
 * const withoutGrid = DEFAULT_SNAP_KINDS.filter((kind) => kind !== ESnapKind.GRID);
 * ```
 * @since 0.1.0
 */
export const DEFAULT_SNAP_KINDS: readonly ESnapKind[] = Object.values(ESnapKind);
