import { itemAt } from "../../assert";
import type { ICubicBezier } from "../../bezier";
import { createAnchor, createPath } from "../../create";
import { fitPolyline } from "../../fit";
import type { IAnchor, IPath } from "../../path";
import { vec2, vec2Distance, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";
import type { IDxfCurve } from "../dxf-curve";
import type { IDxfEntity } from "../dxf-reader";
import { dxfNumber, dxfNumbers } from "../dxf-values";
import { splineBeziers, splinePoint, type IBSpline } from "../spline-beziers";

/** Degré maximal d'une spline DXF lue (au-delà, le fichier est incohérent). */
const MAX_DEGREE = 25;

/** Intervalles initiaux par intervalle de nœuds d'une spline échantillonnée. */
const INITIAL_STEPS = 4;

/** Profondeur maximale de la subdivision adaptative (2¹² sous-intervalles au plus). */
const MAX_DEPTH = 12;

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
 * points + degré + 1, nœuds finis et croissants, un poids strictement positif par point.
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
    weights.every((weight) => weight > 0)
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
 * Échantillonne un arc de courbe par subdivision récursive : un intervalle est coupé en deux
 * tant que le point du milieu s'écarte de plus de `tolerance` du milieu de la corde. La
 * polyligne obtenue suit la courbe à la tolérance près, avec peu de points là où elle est
 * droite (contrairement à un pas fixe, qui manque la précision dans les virages serrés).
 *
 * @param point - Point de la courbe au paramètre t.
 * @param range - Paramètres de début et de fin, et leurs points.
 * @param tolerance - Écart maximal à la corde (mm).
 * @param depth - Profondeur restante.
 * @returns Les points, début compris, fin exclue.
 */
function refine(
  point: (t: number) => IVec2,
  range: readonly [number, IVec2, number, IVec2],
  tolerance: number,
  depth: number,
): IVec2[] {
  const [low, from, high, to] = range;
  const middle = (low + high) / 2;
  const at = point(middle);
  if (depth === 0 || vec2Distance(at, vec2Lerp(from, to, 0.5)) <= tolerance) return [from];
  return [
    ...refine(point, [low, from, middle, at], tolerance, depth - 1),
    ...refine(point, [middle, at, high, to], tolerance, depth - 1),
  ];
}

/**
 * Points échantillonnés d'une spline à la tolérance près, sur chaque intervalle de nœuds non
 * vide (découpé d'abord en quelques pas réguliers, pour ne pas manquer une inflexion).
 *
 * @param spline - Spline.
 * @param weights - Poids.
 * @param tolerance - Écart maximal à la courbe (mm).
 * @returns Les points, du début à la fin du domaine.
 */
function samplePoints(spline: IBSpline, weights: readonly number[], tolerance: number): IVec2[] {
  const { degree, knots, controls } = spline;
  const point = (t: number) => splinePoint(spline, weights, t);
  const points: IVec2[] = [];
  for (let span = degree; span < controls.length; span++) {
    const low = itemAt(knots, span);
    const step = (itemAt(knots, span + 1) - low) / INITIAL_STEPS;
    for (let index = 0; step > 0 && index < INITIAL_STEPS; index++) {
      const from = low + step * index;
      const range = [from, point(from), from + step, point(from + step)] as const;
      points.push(...refine(point, range, tolerance, MAX_DEPTH));
    }
  }
  points.push(point(itemAt(knots, controls.length)));
  return points;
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
 * échantillonnée puis ajustée (Schneider) ; une spline sans points de contrôle utilisables est
 * ajustée sur ses points de passage (groupes 11 / 21). La fermeture éventuelle est faite par le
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
  if (spline.degree > 3 || weights.some((weight) => weight !== 1)) {
    return fitted(samplePoints(spline, weights, tolerance / 4), tolerance / 2, createId);
  }
  const segments = splineBeziers(spline);
  if (segments.length === 0) return undefined;
  const path: IPath = createPath(bezierAnchors(segments, createId), false);
  return { path, approximated: false };
}
