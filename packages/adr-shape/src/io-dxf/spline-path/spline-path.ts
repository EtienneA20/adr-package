import { itemAt } from "../../assert";
import { bezierPoint, type ICubicBezier } from "../../bezier";
import { createAnchor, createPath } from "../../create";
import { fitPolyline } from "../../fit";
import type { IAnchor, IPath } from "../../path";
import { vec2, vec2Add, vec2Distance, vec2Scale, vec2Sub, type IVec2 } from "../../vector";
import type { IDxfCurve } from "../dxf-curve";
import type { IDxfEntity } from "../dxf-reader";
import { dxfNumber, dxfNumbers } from "../dxf-values";
import {
  rationalPoint,
  rationalSpan,
  splineBeziers,
  type IBSpline,
  type ICurvePoint,
  type IRationalBezier,
} from "../spline-beziers";

/** Degré maximal d'une spline DXF lue (au-delà, le fichier est incohérent). */
const MAX_DEGREE = 25;

/** Profondeur maximale de la subdivision d'un intervalle de nœuds. */
const MAX_DEPTH = 12;

/**
 * Plus petit poids lu (le plus grand est borné avec les autres valeurs de l'entité) : un poids
 * infime ferait déborder la division des coordonnées homogènes.
 */
const MIN_WEIGHT = 1e-12;

/**
 * Plus petite tolérance d'approximation, relative à l'étendue de la spline (2 µm pour 2 m) :
 * borne le nombre de segments d'une spline kilométrique d'un fichier hostile.
 */
const RELATIVE_TOLERANCE = 1e-6;

/** Distance sous laquelle deux points sont confondus (mm). */
const SAME_POINT = 1e-9;

/**
 * Points d'une suite de paires de coordonnées (groupes x et y), ignorés si une coordonnée
 * manque ou n'est pas un nombre fini.
 *
 * @param entity - Entité.
 * @param xCode - Code des abscisses.
 * @returns Les points, ou `undefined` si une coordonnée est illisible.
 */
function pointsOf(entity: IDxfEntity, xCode: number): IVec2[] | undefined {
  const xs = dxfNumbers(entity.pairs, xCode);
  const ys = dxfNumbers(entity.pairs, xCode + 10);
  if (xs.length !== ys.length || ![...xs, ...ys].every(Number.isFinite)) return undefined;
  return xs.map((x, index) => vec2(x, itemAt(ys, index)));
}

/**
 * Description cohérente d'une spline : degré entier, assez de points, autant de nœuds que
 * points + degré + 1, nœuds finis et croissants, un poids strictement positif par point, points non confondus.
 *
 * @param spline - Spline lue.
 * @param weights - Poids lus.
 * @returns Vrai si la spline est exploitable.
 */
function consistent(spline: IBSpline, weights: readonly number[]): boolean {
  const { degree, knots, controls } = spline;
  return (
    Number.isInteger(degree) &&
    degree >= 1 &&
    degree <= MAX_DEGREE &&
    controls.length > degree &&
    knots.length === controls.length + degree + 1 &&
    knots.every((knot, index) => Number.isFinite(knot) && knot >= (knots[index - 1] ?? knot)) &&
    weights.length === controls.length &&
    weights.every((weight) => weight >= MIN_WEIGHT) &&
    controls.some((point) => vec2Distance(point, itemAt(controls, 0)) > SAME_POINT)
  );
}

/**
 * Spline définie par ses points de contrôle, si sa description est cohérente.
 *
 * @param entity - Entité SPLINE.
 * @returns La spline et ses poids (tous 1 si absents), ou `undefined`.
 */
function controlSpline(entity: IDxfEntity): { spline: IBSpline; weights: number[] } | undefined {
  const controls = pointsOf(entity, 10) ?? [];
  const spline = {
    degree: dxfNumber(entity.pairs, 71, 3),
    knots: dxfNumbers(entity.pairs, 40),
    controls,
  };
  const read = dxfNumbers(entity.pairs, 41);
  const weights = read.length === 0 ? controls.map(() => 1) : read;
  return consistent(spline, weights) ? { spline, weights } : undefined;
}

/**
 * Ancres d'une suite de segments de Bézier raccordés.
 *
 * @param segments - Segments, au moins un.
 * @param createId - Générateur d'identifiants.
 * @returns Les ancres.
 */
function bezierAnchors(segments: readonly ICubicBezier[], createId: () => string): IAnchor[] {
  const zero = vec2(0, 0);
  const anchors = segments.map((segment, index) =>
    createAnchor(segment.p0, {
      createId,
      handleIn: index === 0 ? zero : vec2Sub(itemAt(segments, index - 1).p2, segment.p0),
      handleOut: vec2Sub(segment.p1, segment.p0),
    }),
  );
  const last = itemAt(segments, segments.length - 1);
  return [...anchors, createAnchor(last.p3, { createId, handleIn: vec2Sub(last.p2, last.p3) })];
}

/**
 * Cubiques qui approchent une portion d'un intervalle de nœuds : la cubique d'Hermite (mêmes
 * extrémités et mêmes dérivées que la courbe), coupée en deux tant qu'elle s'écarte de la courbe
 * de plus de `tolerance` au quart, au milieu ou aux trois quarts. L'erreur décroît comme la
 * puissance 4 du pas : quelques segments suffisent, et les tangentes exactes gardent le tracé
 * lisse (de Boor, Höllig et Sabin, « High accuracy geometric Hermite interpolation », 1987).
 *
 * @param exact - Courbe de l'intervalle.
 * @param from - Début : position, point et dérivée.
 * @param to - Fin.
 * @param limits - Écart maximal (mm) et profondeur restante.
 * @returns Les cubiques, dans l'ordre.
 */
function hermiteBeziers(
  exact: IRationalBezier,
  from: ICurvePoint & { readonly s: number },
  to: ICurvePoint & { readonly s: number },
  limits: { readonly tolerance: number; readonly depth: number },
): ICubicBezier[] {
  const step = to.s - from.s;
  const curve: ICubicBezier = {
    p0: from.point,
    p1: vec2Add(from.point, vec2Scale(from.derivative, step / 3)),
    p2: vec2Sub(to.point, vec2Scale(to.derivative, step / 3)),
    p3: to.point,
  };
  const { tolerance, depth } = limits;
  const close = [0.25, 0.5, 0.75].every((t) => {
    const { point } = rationalPoint(exact, from.s + step * t);
    return vec2Distance(bezierPoint(curve, t), point) <= tolerance;
  });
  if (close || depth === 0) return [curve];
  const s = from.s + step / 2;
  const middle = { s, ...rationalPoint(exact, s) };
  const next = { tolerance, depth: depth - 1 };
  return [...hermiteBeziers(exact, from, middle, next), ...hermiteBeziers(exact, middle, to, next)];
}

/**
 * Cubiques qui approchent une spline rationnelle ou de degré supérieur à 3, intervalle de nœuds
 * par intervalle de nœuds (la courbe est lisse à l'intérieur de chacun).
 *
 * @param spline - Spline.
 * @param weights - Poids.
 * @param tolerance - Écart maximal à la courbe (mm).
 * @returns Les cubiques, du début à la fin du domaine.
 */
function approximateBeziers(
  spline: IBSpline,
  weights: readonly number[],
  tolerance: number,
): ICubicBezier[] {
  const { degree, knots, controls } = spline;
  const result: ICubicBezier[] = [];
  for (let span = degree; span < controls.length; span++) {
    if (itemAt(knots, span + 1) <= itemAt(knots, span)) continue;
    const exact = rationalSpan(spline, weights, span);
    const from = { s: 0, ...rationalPoint(exact, 0) };
    const to = { s: 1, ...rationalPoint(exact, 1) };
    const curves = hermiteBeziers(exact, from, to, { tolerance, depth: MAX_DEPTH });
    for (const curve of curves) result.push(curve);
  }
  return result;
}

/**
 * Étendue des points de contrôle : la plus grande dimension de leur boîte englobante.
 *
 * @param controls - Points, au moins un.
 * @returns L'étendue (mm).
 */
function extentOf(controls: readonly IVec2[]): number {
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const { x, y } of controls) {
    [minX, maxX] = [Math.min(minX, x), Math.max(maxX, x)];
    [minY, maxY] = [Math.min(minY, y), Math.max(maxY, y)];
  }
  return Math.max(maxX - minX, maxY - minY);
}

/**
 * Courbe ajustée sur des points, s'ils ne sont pas tous confondus.
 *
 * @param points - Points.
 * @param tolerance - Écart maximal (mm).
 * @param createId - Générateur d'identifiants.
 * @returns La courbe approchée, ou `undefined`.
 */
function fitted(
  points: readonly IVec2[],
  tolerance: number,
  createId: () => string,
): IDxfCurve | undefined {
  const first = points[0];
  if (first === undefined || points.every((point) => vec2Distance(point, first) <= SAME_POINT)) {
    return undefined;
  }
  return { path: fitPolyline(points, { tolerance, createId }), approximated: true };
}

/**
 * Tracé ouvert d'une entité SPLINE.
 *
 * Une spline non rationnelle de degré 1 à 3 est convertie exactement en cubiques
 * (décomposition en segments de Bézier) ; une spline rationnelle ou de degré supérieur est
 * approchée par des cubiques de mêmes tangentes ; une spline sans points de contrôle utilisables est
 * ajustée sur ses points de passage (groupes 11 / 21 ; Schneider). La fermeture éventuelle est faite par le
 * chaînage des extrémités.
 *
 * @param entity - Entité SPLINE.
 * @param tolerance - Écart maximal d'une approximation (mm).
 * @param createId - Générateur d'identifiants.
 * @returns Le tracé et s'il est approché, ou `undefined` pour une spline inexploitable.
 * @internal
 */
export function splinePath(
  entity: IDxfEntity,
  tolerance: number,
  createId: () => string,
): IDxfCurve | undefined {
  const control = controlSpline(entity);
  if (control === undefined) return fitted(pointsOf(entity, 11) ?? [], tolerance, createId);
  const { spline, weights } = control;
  const approximated = spline.degree > 3 || weights.some((weight) => weight !== 1);
  // La moitié de la tolérance : l'écart n'est mesuré qu'en trois positions par segment.
  const limit = Math.max(tolerance, extentOf(spline.controls) * RELATIVE_TOLERANCE) / 2;
  const segments = approximated
    ? approximateBeziers(spline, weights, limit)
    : splineBeziers(spline);
  if (segments.length === 0) return undefined;
  const path: IPath = createPath(bezierAnchors(segments, createId), false);
  return { path, approximated };
}
