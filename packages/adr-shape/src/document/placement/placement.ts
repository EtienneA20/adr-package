import type { IVec2 } from "../../vector";
import type { EPlacementKind } from "../placement-kind";

/**
 * Placement libre d'une pièce : miroir éventuel (symétrie par rapport à l'axe y local), puis
 * rotation autour de l'origine locale, puis translation.
 *
 * @example
 * ```ts
 * const placement: IFreePlacement = {
 *   kind: EPlacementKind.FREE,
 *   position: vec2(100, 0),
 *   rotation: Math.PI / 2,
 *   mirrored: false,
 * };
 * ```
 * @since 0.1.0
 */
export interface IFreePlacement {
  /** Nature du placement. */
  readonly kind: typeof EPlacementKind.FREE;
  /** Position de l'origine locale dans le document (mm). */
  readonly position: IVec2;
  /** Rotation (radians, sens trigonométrique). */
  readonly rotation: number;
  /** Pièce retournée (symétrie d'axe y local, appliquée avant la rotation). */
  readonly mirrored: boolean;
}

/**
 * Placement ancré : le point nommé `point` de la pièce coïncide avec le point nommé
 * `targetPoint` de la pièce `targetPartId`. Le repère de la pièce est celui de la cible,
 * tourné de `rotation` (et retourné si `mirrored`) : déplacer ou tourner la cible entraîne la
 * pièce.
 *
 * @example
 * ```ts
 * const handle: IAnchoredPlacement = {
 *   kind: EPlacementKind.ANCHORED,
 *   targetPartId: blade.id,
 *   targetPoint: "junction",
 *   point: "junction",
 *   rotation: 0,
 *   mirrored: false,
 * };
 * ```
 * @since 0.1.0
 */
export interface IAnchoredPlacement {
  /** Nature du placement. */
  readonly kind: typeof EPlacementKind.ANCHORED;
  /** Identifiant de la pièce cible. */
  readonly targetPartId: string;
  /** Nom du point nommé de la cible. */
  readonly targetPoint: string;
  /** Nom du point nommé de cette pièce, posé sur le point cible. */
  readonly point: string;
  /** Rotation relative au repère de la cible (radians). */
  readonly rotation: number;
  /** Pièce retournée par rapport à la cible (symétrie d'axe y local). */
  readonly mirrored: boolean;
}

/**
 * Placement d'une pièce : libre ou ancré (union discriminée par `kind`).
 *
 * @example
 * ```ts
 * function describe(placement: Placement): string {
 *   return placement.kind === EPlacementKind.FREE ? "libre" : `sur ${placement.targetPartId}`;
 * }
 * ```
 * @since 0.1.0
 */
export type Placement = IFreePlacement | IAnchoredPlacement;
