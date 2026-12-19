import { assertPositive } from "../../assert";
import { DEFAULT_FLATTEN_TOLERANCE } from "../../units";
import { type IVec2, vec2Length } from "../../vector";
import { bezierPoint } from "../bezier-evaluation";
import type { ICubicBezier } from "../cubic-bezier";
import { isBezierLinear } from "../is-bezier-linear";

/**
 * Options d'aplatissement d'une courbe en polyligne.
 *
 * @example
 * ```ts
 * const options: IFlattenOptions = { tolerance: 0.05 };
 * ```
 * @since 0.1.0
 */
export interface IFlattenOptions {
  /** Écart maximal entre la courbe et la polyligne, en mm (défaut {@link DEFAULT_FLATTEN_TOLERANCE}). */
  readonly tolerance?: number;
}

/**
 * Polyligne issue de l'aplatissement d'un segment.
 *
 * @example
 * ```ts
 * const { points, params } = flattenBezier(curve);
 * ```
 * @since 0.1.0
 */
export interface IFlattenedBezier {
  /** Points de la polyligne, extrémités du segment comprises. */
  readonly points: readonly IVec2[];
  /** Paramètre t de chaque point, croissant de 0 à 1. */
  readonly params: readonly number[];
}

/**
 * Nombre maximal de sous-segments : la tolérance par défaut est tenue jusqu'à des courbes de
 * plusieurs kilomètres (`MAX_COORDINATE`). Au-delà, une coordonnée aberrante (1e30) demanderait
 * des milliards de points.
 */
const MAX_SEGMENTS = 20_000;

/**
 * Nombre de subdivisions uniformes qui garantit l'écart demandé.
 *
 * Formule de Wang (Wang Guo-Jin, 1984 ; voir Filip, Magedson et Markot, « Surface algorithms
 * using bounds on derivatives », CAGD, 1986) : pour une cubique, n = ⌈√(3 · 2 · M / (8 ·
 * tolérance))⌉ où M majore la norme des différences secondes des points de contrôle. La borne
 * est garantie (pas d'estimation), déterministe et sans récursion : le coût est connu d'avance,
 * et plafonné à `MAX_SEGMENTS`.
 *
 * @param curve - Segment.
 * @param tolerance - Écart maximal (mm).
 * @returns Le nombre de sous-segments (de 1 à `MAX_SEGMENTS`).
 */
function wangSegmentCount(curve: ICubicBezier, tolerance: number): number {
  const { p0, p1, p2, p3 } = curve;
  const first = vec2Length({ x: p2.x - 2 * p1.x + p0.x, y: p2.y - 2 * p1.y + p0.y });
  const second = vec2Length({ x: p3.x - 2 * p2.x + p1.x, y: p3.y - 2 * p2.y + p1.y });
  const bound = Math.max(first, second);
  return Math.min(MAX_SEGMENTS, Math.max(1, Math.ceil(Math.sqrt((0.75 * bound) / tolerance))));
}

/**
 * Aplatit un segment en polyligne, à une tolérance garantie.
 *
 * Le nombre de points vient de la formule de Wang (borne garantie, sans récursion) ; un
 * segment droit donne ses deux extrémités. À utiliser pour le rendu, la validation ou tout
 * calcul sur polyligne.
 *
 * @param curve - Segment.
 * @param options - Tolérance d'aplatissement.
 * @returns Les points (extrémités exactes) et leurs paramètres t.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la tolérance n'est pas strictement positive.
 * @example
 * ```ts
 * const { points } = flattenBezier(curve, { tolerance: 0.01 });
 * ```
 * @since 0.1.0
 */
export function flattenBezier(
  curve: ICubicBezier,
  options: IFlattenOptions = {},
): IFlattenedBezier {
  const tolerance = options.tolerance ?? DEFAULT_FLATTEN_TOLERANCE;
  assertPositive(tolerance, "tolerance");
  const count = isBezierLinear(curve) ? 1 : wangSegmentCount(curve, tolerance);
  const points: IVec2[] = [curve.p0];
  const params: number[] = [0];
  for (let index = 1; index < count; index++) {
    const t = index / count;
    points.push(bezierPoint(curve, t));
    params.push(t);
  }
  points.push(curve.p3);
  params.push(1);
  return { points, params };
}
