import type { PatternZone } from "../surface-zone";

/**
 * Motif de surface répété le long d'une ou plusieurs plages de bord : gravure, stries,
 * guillochage, cannelures. Sur les faces, il couvre une bande de largeur `width` depuis le bord ;
 * sur le flanc, toute sa hauteur. Il se répète tous les `step` mm le long du bord. Son relief
 * est rendu par une carte de normales (la géométrie n'est pas déformée) ; il ne s'applique
 * qu'aux extrusions. Le créer avec `createSurfacePattern`, qui contrôle ses valeurs.
 *
 * @example
 * ```ts
 * const grooves: ISurfacePattern = createSurfacePattern({
 *   id: "stries",
 *   edgeRanges: ["dos"],
 *   zones: [ESurfaceZone.SIDE],
 *   step: 2,
 *   normalMap: "/textures/strie-n.webp",
 * });
 * ```
 * @since 0.1.0
 */
export interface ISurfacePattern {
  /** Identifiant, unique dans l'apparence de la pièce. */
  readonly id: string;
  /** Noms des plages de bord de la pièce ; absent : tout le pourtour, trous compris. */
  readonly edgeRanges?: readonly string[];
  /** Zones couvertes, au moins une, sans doublon. */
  readonly zones: readonly PatternZone[];
  /** Largeur de la bande sur les faces, mesurée depuis le bord (mm, strictement positive). */
  readonly width: number;
  /** Période du motif le long du bord (mm, strictement positive). */
  readonly step: number;
  /** Décalage du motif le long du bord (mm). */
  readonly offset: number;
  /** Carte de normales d'une période du motif (URL ou data URL). */
  readonly normalMap: string;
  /** Intensité du relief (positive ou nulle ; 1 : carte telle quelle). */
  readonly strength: number;
  /** Matériau de la bande ; absent : celui de la zone recouverte. */
  readonly materialId?: string;
}
