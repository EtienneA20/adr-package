/**
 * Zones d'un maillage, pour leur donner chacune un matériau :
 *
 * - `TOP`, `BOTTOM` : faces planes haute et basse d'une plaque ;
 * - `SIDE` : flancs d'une plaque, surface latérale d'un loft ;
 * - `PROFILE` : parties des faces amincies par un traitement de bord (`treatmentId`) ;
 * - `CAP` : extrémités d'un loft.
 *
 * @example
 * ```ts
 * const edges = mesh.groups.filter((group) => group.kind === EMeshGroupKind.PROFILE);
 * ```
 * @since 0.1.0
 */
export const EMeshGroupKind = {
  /** Face haute (z positif). */
  TOP: "top",
  /** Face basse. */
  BOTTOM: "bottom",
  /** Flancs, surface latérale. */
  SIDE: "side",
  /** Zone profilée par un traitement de bord. */
  PROFILE: "profile",
  /** Extrémité d'un loft. */
  CAP: "cap",
} as const;

/** Valeur possible de {@link EMeshGroupKind}. */
export type EMeshGroupKind = (typeof EMeshGroupKind)[keyof typeof EMeshGroupKind];
