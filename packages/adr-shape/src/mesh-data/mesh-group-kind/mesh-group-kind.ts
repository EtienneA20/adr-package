import { ESurfaceZone } from "../../material";

/**
 * Zones d'un maillage, pour leur donner chacune un matériau. Alias de `ESurfaceZone` (mêmes
 * valeurs) : une pièce associe ses matériaux aux zones sans dépendre de `/mesh`.
 *
 * - `TOP`, `BOTTOM` : faces planes haute et basse d'une plaque ;
 * - `SIDE` : flancs d'une plaque, surface latérale d'un loft ;
 * - `PROFILE` : parties des faces amincies par un traitement de bord (`treatmentId`) ;
 * - `CAP` : extrémités d'un loft ;
 * - `PATTERN` : bandes couvertes par un motif de surface (`patternId`, `coveredZone`).
 *
 * @example
 * ```ts
 * const edges = mesh.groups.filter((group) => group.kind === EMeshGroupKind.PROFILE);
 * ```
 * @since 0.1.0
 */
export const EMeshGroupKind = ESurfaceZone;

/** Valeur possible de {@link EMeshGroupKind}. */
export type EMeshGroupKind = ESurfaceZone;
