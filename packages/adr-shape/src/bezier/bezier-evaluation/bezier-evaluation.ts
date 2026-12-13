import { assertParameter } from "../../assert";
import { EPSILON } from "../../units";
import { type IVec2, vec2Cross, vec2Length, vec2Normalize, vec2Perp, vec2Sub } from "../../vector";
import type { ICubicBezier } from "../cubic-bezier";

/**
 * Point, tangente, normale et courbure d'une courbe en un paramètre.
 *
 * @example
 * ```ts
 * const { point, normal } = bezierSample(curve, 0.5);
 * ```
 * @since 0.1.0
 */
export interface ICurveSample {
  /** Point de la courbe (mm). */
  readonly point: IVec2;
  /** Tangente unitaire, dans le sens de parcours. */
  readonly tangent: IVec2;
  /** Normale unitaire, à gauche de la tangente. */
  readonly normal: IVec2;
  /** Courbure signée (1/mm) : positive si la courbe tourne à gauche, 0 sur une droite. */
  readonly curvature: number;
}

/**
 * Point d'un segment au paramètre `t` (polynômes de Bernstein).
 *
 * @param curve - Segment.
 * @param t - Paramètre dans [0, 1].
 * @returns Le point B(t).
 * @throws {@link ShapeError} `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].
 * @example
 * ```ts
 * bezierPoint(curve, 0); // curve.p0
 * bezierPoint(curve, 1); // curve.p3
 * ```
 * @since 0.1.0
 */
export function bezierPoint(curve: ICubicBezier, t: number): IVec2 {
  assertParameter(t);
  const s = 1 - t;
  const w0 = s * s * s;
  const w1 = 3 * s * s * t;
  const w2 = 3 * s * t * t;
  const w3 = t * t * t;
  const { p0, p1, p2, p3 } = curve;
  return {
    x: w0 * p0.x + w1 * p1.x + w2 * p2.x + w3 * p3.x,
    y: w0 * p0.y + w1 * p1.y + w2 * p2.y + w3 * p3.y,
  };
}

/**
 * Dérivée première d'un segment au paramètre `t` (vecteur vitesse, en mm par unité de t).
 *
 * @param curve - Segment.
 * @param t - Paramètre dans [0, 1].
 * @returns Le vecteur B'(t) ; nul au départ d'un segment dont la poignée sortante est nulle.
 * @throws {@link ShapeError} `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].
 * @example
 * ```ts
 * bezierDerivative(curve, 0); // 3 × (curve.p1 − curve.p0)
 * ```
 * @since 0.1.0
 */
export function bezierDerivative(curve: ICubicBezier, t: number): IVec2 {
  assertParameter(t);
  const s = 1 - t;
  const w0 = 3 * s * s;
  const w1 = 6 * s * t;
  const w2 = 3 * t * t;
  const { p0, p1, p2, p3 } = curve;
  return {
    x: w0 * (p1.x - p0.x) + w1 * (p2.x - p1.x) + w2 * (p3.x - p2.x),
    y: w0 * (p1.y - p0.y) + w1 * (p2.y - p1.y) + w2 * (p3.y - p2.y),
  };
}

/**
 * Dérivée seconde au paramètre `t`.
 *
 * @param curve - Segment.
 * @param t - Paramètre dans [0, 1] (non vérifié).
 * @returns Le vecteur B''(t).
 */
function secondDerivative(curve: ICubicBezier, t: number): IVec2 {
  const s = 1 - t;
  const { p0, p1, p2, p3 } = curve;
  return {
    x: 6 * s * (p2.x - 2 * p1.x + p0.x) + 6 * t * (p3.x - 2 * p2.x + p1.x),
    y: 6 * s * (p2.y - 2 * p1.y + p0.y) + 6 * t * (p3.y - 2 * p2.y + p1.y),
  };
}

/** Écart en t pour la tangente de repli aux points singuliers. */
const SINGULAR_STEP = 1e-4;

/**
 * Tangente unitaire là où la dérivée s'annule (poignée nulle, point de rebroussement).
 *
 * La direction limite de la courbe y est celle d'une corde très courte autour de `t` ; si la
 * courbe est réduite à un point, on se rabat sur la corde du segment entier.
 *
 * @param curve - Segment.
 * @param t - Paramètre dans [0, 1].
 * @returns La tangente unitaire, ou le vecteur nul pour un segment réduit à un point.
 */
function singularTangent(curve: ICubicBezier, t: number): IVec2 {
  const before = bezierPoint(curve, Math.max(0, t - SINGULAR_STEP));
  const after = bezierPoint(curve, Math.min(1, t + SINGULAR_STEP));
  const local = vec2Normalize(vec2Sub(after, before));
  return local.x !== 0 || local.y !== 0 ? local : vec2Normalize(vec2Sub(curve.p3, curve.p0));
}

/**
 * Point, tangente, normale et courbure d'un segment au paramètre `t`.
 *
 * Aux points singuliers (dérivée nulle : poignée nulle, rebroussement), la tangente est la
 * direction limite de la courbe et la courbure vaut 0.
 *
 * @param curve - Segment.
 * @param t - Paramètre dans [0, 1].
 * @returns Le point, la tangente et la normale unitaires, et la courbure signée.
 * @throws {@link ShapeError} `INVALID_PARAMETER` si `t` n'est pas dans [0, 1].
 * @example
 * ```ts
 * const { tangent, curvature } = bezierSample(curve, 0.5);
 * const radius = curvature === 0 ? Infinity : 1 / Math.abs(curvature);
 * ```
 * @since 0.1.0
 */
export function bezierSample(curve: ICubicBezier, t: number): ICurveSample {
  const point = bezierPoint(curve, t);
  const velocity = bezierDerivative(curve, t);
  const speed = vec2Length(velocity);
  if (speed < EPSILON) {
    const tangent = singularTangent(curve, t);
    return { point, tangent, normal: vec2Perp(tangent), curvature: 0 };
  }
  const tangent = { x: velocity.x / speed, y: velocity.y / speed };
  const curvature = vec2Cross(velocity, secondDerivative(curve, t)) / speed ** 3;
  return { point, tangent, normal: vec2Perp(tangent), curvature };
}
