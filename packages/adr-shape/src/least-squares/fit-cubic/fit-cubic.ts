import { itemAt } from "../../assert";
import { bezierDerivative, bezierPoint, type ICubicBezier } from "../../bezier";
import { EPSILON } from "../../units";
import { vec2Add, vec2Distance, vec2Dot, vec2Scale, vec2Sub, type IVec2 } from "../../vector";

/** Nombre de passes de reparamétrisation de Newton dans `fitCubic`. */
const REPARAMETERIZE_PASSES = 4;

/**
 * Paramètres proportionnels à la longueur de corde cumulée (premier 0, dernier 1) :
 * l'estimation initiale classique des paramètres des points à ajuster.
 *
 * @param points - Points (au moins 2).
 * @returns Un paramètre par point, croissant de 0 à 1.
 * @internal
 */
export function chordLengthParams(points: readonly IVec2[]): number[] {
  const cumulative = [0];
  for (let index = 1; index < points.length; index++) {
    const step = vec2Distance(itemAt(points, index - 1), itemAt(points, index));
    cumulative.push(itemAt(cumulative, -1) + step);
  }
  const total = itemAt(cumulative, -1);
  return cumulative.map((length, index) =>
    total === 0 ? index / Math.max(1, points.length - 1) : length / total,
  );
}

/**
 * Cubique d'extrémités imposées, de directions de poignées imposées, dont les longueurs de
 * poignées minimisent l'écart quadratique aux points (système 2 × 2 de Schneider). Si le
 * système est dégénéré ou donne une longueur négative, on prend le tiers de la corde
 * (heuristique de Schneider).
 *
 * @param points - Points à approcher (premier et dernier : extrémités).
 * @param params - Paramètre de chaque point.
 * @param startTangent - Direction unitaire de la poignée de départ.
 * @param endTangent - Direction unitaire de la poignée d'arrivée (vers l'intérieur).
 * @returns La cubique.
 */
function solveHandles(
  points: readonly IVec2[],
  params: readonly number[],
  startTangent: IVec2,
  endTangent: IVec2,
): ICubicBezier {
  const p0 = itemAt(points, 0);
  const p3 = itemAt(points, -1);
  let c00 = 0;
  let c01 = 0;
  let c11 = 0;
  let x0 = 0;
  let x1 = 0;
  params.forEach((u, index) => {
    const s = 1 - u;
    const a1 = vec2Scale(startTangent, 3 * s * s * u);
    const a2 = vec2Scale(endTangent, 3 * s * u * u);
    const base = vec2Add(
      vec2Scale(p0, s * s * s + 3 * s * s * u),
      vec2Scale(p3, 3 * s * u * u + u * u * u),
    );
    const rest = vec2Sub(itemAt(points, index), base);
    c00 += vec2Dot(a1, a1);
    c01 += vec2Dot(a1, a2);
    c11 += vec2Dot(a2, a2);
    x0 += vec2Dot(a1, rest);
    x1 += vec2Dot(a2, rest);
  });
  const chord = vec2Distance(p0, p3);
  const determinant = c00 * c11 - c01 * c01;
  let alpha1 = Math.abs(determinant) < EPSILON ? 0 : (x0 * c11 - x1 * c01) / determinant;
  let alpha2 = Math.abs(determinant) < EPSILON ? 0 : (c00 * x1 - c01 * x0) / determinant;
  if (alpha1 < EPSILON * chord || alpha2 < EPSILON * chord) {
    alpha1 = chord / 3;
    alpha2 = chord / 3;
  }
  return {
    p0,
    p1: vec2Add(p0, vec2Scale(startTangent, alpha1)),
    p2: vec2Add(p3, vec2Scale(endTangent, alpha2)),
    p3,
  };
}

/**
 * Améliore le paramètre d'un point par un pas de Newton sur `(Q(u) − d)·Q'(u) = 0`.
 *
 * @param curve - Cubique courante.
 * @param point - Point à approcher.
 * @param u - Paramètre courant.
 * @returns Le nouveau paramètre, dans [0, 1].
 */
function newtonStep(curve: ICubicBezier, point: IVec2, u: number): number {
  const offset = vec2Sub(bezierPoint(curve, u), point);
  const velocity = bezierDerivative(curve, u);
  const { p0, p1, p2, p3 } = curve;
  const s = 1 - u;
  const acceleration = {
    x: 6 * (s * (p2.x - 2 * p1.x + p0.x) + u * (p3.x - 2 * p2.x + p1.x)),
    y: 6 * (s * (p2.y - 2 * p1.y + p0.y) + u * (p3.y - 2 * p2.y + p1.y)),
  };
  const slope = vec2Dot(velocity, velocity) + vec2Dot(offset, acceleration);
  if (slope <= 0) return u;
  return Math.min(1, Math.max(0, u - vec2Dot(offset, velocity) / slope));
}

/**
 * Écart maximal entre les points et la cubique, chaque point comparé au point de même
 * paramètre.
 *
 * @param curve - Cubique.
 * @param points - Points.
 * @param params - Paramètre de chaque point.
 * @returns L'écart maximal (mm) et l'index du point le plus éloigné.
 * @internal
 */
export function fitError(
  curve: ICubicBezier,
  points: readonly IVec2[],
  params: readonly number[],
): { readonly distance: number; readonly index: number } {
  let worst = { distance: 0, index: 0 };
  points.forEach((point, index) => {
    const distance = vec2Distance(bezierPoint(curve, itemAt(params, index)), point);
    if (distance > worst.distance) worst = { distance, index };
  });
  return worst;
}

/**
 * Cubique qui approche une suite de points par moindres carrés, extrémités et directions de
 * poignées imposées (P. J. Schneider, « An Algorithm for Automatically Fitting Digitized
 * Curves », Graphics Gems, 1990) : résolution des longueurs de poignées, puis quelques passes
 * de reparamétrisation de Newton, qui réduisent nettement l'écart pour un coût faible.
 *
 * @param points - Points à approcher (au moins 2 ; premier et dernier : extrémités).
 * @param startTangent - Direction unitaire de la poignée de départ.
 * @param endTangent - Direction unitaire de la poignée d'arrivée (de la fin vers l'intérieur).
 * @param initialParams - Paramètres de départ (défaut : longueur de corde).
 * @returns La cubique et les paramètres finaux des points.
 * @internal
 */
export function fitCubic(
  points: readonly IVec2[],
  startTangent: IVec2,
  endTangent: IVec2,
  initialParams: readonly number[] = chordLengthParams(points),
): { readonly curve: ICubicBezier; readonly params: readonly number[] } {
  let params = initialParams;
  let curve = solveHandles(points, params, startTangent, endTangent);
  for (let pass = 0; pass < REPARAMETERIZE_PASSES; pass++) {
    const current = curve;
    params = params.map((u, index) => newtonStep(current, itemAt(points, index), u));
    curve = solveHandles(points, params, startTangent, endTangent);
  }
  return { curve, params };
}
