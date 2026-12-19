/**
 * Zone de la surface d'une pièce en volume, à laquelle on associe un matériau : faces haute
 * et basse, flancs, zones profilées par un traitement de bord, extrémités d'un loft, bandes de
 * motif. C'est aussi le type des groupes d'un maillage de `/mesh` (`IMeshGroup.kind`) : une
 * pièce associe ses matériaux aux zones sans dépendre de `/mesh`, et le rendu retrouve le
 * matériau de chaque groupe.
 *
 * @example
 * ```ts
 * const appearance: IPartAppearance = {
 *   materialId: "noyer",
 *   zoneMaterials: { [ESurfaceZone.SIDE]: "laiton" },
 *   patterns: [],
 * };
 * ```
 * @since 0.1.0
 */
export const ESurfaceZone = {
  /** Face haute (z positif). */
  TOP: "top",
  /** Face basse. */
  BOTTOM: "bottom",
  /** Flancs d'une extrusion, surface latérale d'un loft. */
  SIDE: "side",
  /** Zones profilées par un traitement de bord. */
  PROFILE: "profile",
  /** Extrémités d'un loft. */
  CAP: "cap",
  /** Bandes couvertes par un motif de surface. */
  PATTERN: "pattern",
} as const;

/** Valeur possible de {@link ESurfaceZone}. */
export type ESurfaceZone = (typeof ESurfaceZone)[keyof typeof ESurfaceZone];

/**
 * Zone qu'un motif de surface peut couvrir : la bande des faces haute ou basse le long du bord,
 * ou le flanc.
 *
 * @example
 * ```ts
 * const zones: readonly PatternZone[] = [ESurfaceZone.TOP, ESurfaceZone.SIDE];
 * ```
 * @since 0.1.0
 */
export type PatternZone =
  typeof ESurfaceZone.TOP | typeof ESurfaceZone.BOTTOM | typeof ESurfaceZone.SIDE;
