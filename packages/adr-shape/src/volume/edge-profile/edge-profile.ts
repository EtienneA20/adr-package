import type { IPath } from "../../path";
import type { EEdgeProfileKind } from "../edge-profile-kind";

/**
 * Micro-biseau au bord : sur une petite largeur, une pente plus raide que le profil, qui
 * amincit encore le bord (affûtage).
 *
 * @example
 * ```ts
 * const microBevel: IMicroBevel = { width: 0.5, angle: (20 * Math.PI) / 180 };
 * ```
 * @since 0.1.0
 */
export interface IMicroBevel {
  /** Largeur depuis le bord (mm). */
  readonly width: number;
  /** Angle de la pente avec le plan de la pièce (radians, dans ]0, π/2[). */
  readonly angle: number;
}

/**
 * Pente plate : la matière est retirée linéairement sur `width`, jusqu'à ne laisser que
 * `edgeThickness` au bord.
 *
 * @example
 * ```ts
 * const grind: IFlatProfile = { kind: EEdgeProfileKind.FLAT, width: 25, edgeThickness: 0.3 };
 * ```
 * @since 0.1.0
 */
export interface IFlatProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.FLAT;
  /** Distance au bord sur laquelle la matière est retirée (mm). */
  readonly width: number;
  /** Épaisseur restante au bord (mm). */
  readonly edgeThickness: number;
  /** Micro-biseau facultatif. */
  readonly microBevel?: IMicroBevel;
}

/**
 * Chanfrein : sur chaque face touchée, `height` retirée au bord, décroissant linéairement
 * jusqu'à `width`.
 *
 * @example
 * ```ts
 * const chamfer: IBevelProfile = { kind: EEdgeProfileKind.BEVEL, width: 1, height: 1 };
 * ```
 * @since 0.1.0
 */
export interface IBevelProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.BEVEL;
  /** Largeur du chanfrein (mm). */
  readonly width: number;
  /** Hauteur retirée au bord, par face (mm). */
  readonly height: number;
}

/**
 * Creux : arc de cercle de rayon `radius` qui relie l'épaisseur au bord à la face, sous la
 * corde (plus de matière retirée qu'une pente plate).
 *
 * @example
 * ```ts
 * const hollow: IConcaveProfile = {
 *   kind: EEdgeProfileKind.CONCAVE,
 *   width: 20,
 *   edgeThickness: 0.3,
 *   radius: 125,
 * };
 * ```
 * @since 0.1.0
 */
export interface IConcaveProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.CONCAVE;
  /** Distance au bord sur laquelle la matière est retirée (mm). */
  readonly width: number;
  /** Épaisseur restante au bord (mm). */
  readonly edgeThickness: number;
  /** Rayon de l'arc (mm), au moins la moitié de la corde. */
  readonly radius: number;
  /** Micro-biseau facultatif. */
  readonly microBevel?: IMicroBevel;
}

/**
 * Bombé : arc de cercle au-dessus de la corde (moins de matière retirée qu'une pente plate).
 *
 * @example
 * ```ts
 * const convex: IConvexProfile = {
 *   kind: EEdgeProfileKind.CONVEX,
 *   width: 15,
 *   edgeThickness: 0.5,
 *   bulge: 0.6,
 * };
 * ```
 * @since 0.1.0
 */
export interface IConvexProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.CONVEX;
  /** Distance au bord sur laquelle la matière est retirée (mm). */
  readonly width: number;
  /** Épaisseur restante au bord (mm). */
  readonly edgeThickness: number;
  /** Bombé, de 0 (pente plate) à 1 (arc tangent à la face). */
  readonly bulge: number;
}

/**
 * Arrondi : quart de cercle de rayon `radius` sur chaque face touchée (largeur et profondeur
 * égales au rayon).
 *
 * @example
 * ```ts
 * const rounded: IRoundedProfile = { kind: EEdgeProfileKind.ROUNDED, radius: 3 };
 * ```
 * @since 0.1.0
 */
export interface IRoundedProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.ROUNDED;
  /** Rayon (mm). */
  readonly radius: number;
}

/**
 * Courbe personnalisée, dans un repère normalisé : x = distance au bord rapportée à `width`
 * (de 0 à 1), y = part de `depth` retirée (1 au bord, 0 à la fin de la courbe). La courbe est
 * un tracé ouvert, monotone en x.
 *
 * @example
 * ```ts
 * const custom: ICustomProfile = {
 *   kind: EEdgeProfileKind.CUSTOM,
 *   width: 10,
 *   depth: 1.5,
 *   curve: createPolylinePath([vec2(0, 1), vec2(0.3, 0.2), vec2(1, 0)], { closed: false }),
 * };
 * ```
 * @since 0.1.0
 */
export interface ICustomProfile {
  /** Nature du profil. */
  readonly kind: typeof EEdgeProfileKind.CUSTOM;
  /** Distance au bord sur laquelle la matière est retirée (mm). */
  readonly width: number;
  /** Profondeur maximale retirée par face (mm). */
  readonly depth: number;
  /** Courbe normalisée. */
  readonly curve: IPath;
}

/**
 * Profil de bord : un des préréglages d'{@link EEdgeProfileKind}, avec ses paramètres.
 *
 * @example
 * ```ts
 * const profile: EdgeProfile = { kind: EEdgeProfileKind.BEVEL, width: 2, height: 1 };
 * ```
 * @since 0.1.0
 */
export type EdgeProfile =
  | IFlatProfile
  | IBevelProfile
  | IConcaveProfile
  | IConvexProfile
  | IRoundedProfile
  | ICustomProfile;
