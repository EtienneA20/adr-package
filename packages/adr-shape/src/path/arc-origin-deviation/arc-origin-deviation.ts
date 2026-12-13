import { bezierPoint, type ICubicBezier } from "../../bezier";
import { type IVec2, vec2Angle, vec2Distance, vec2Sub } from "../../vector";
import type { IArcOrigin } from "../anchor";

/** Échantillons par segment : l'écart d'une cubique à un arc varie lentement en t. */
const SAMPLES = 32;
const TAU = 2 * Math.PI;

/**
 * Point de l'arc à un angle polaire.
 *
 * @param arc - Arc.
 * @param angle - Angle polaire (radians).
 * @returns Le point du cercle.
 */
function pointAt(arc: IArcOrigin, angle: number): IVec2 {
  return {
    x: arc.center.x + arc.radius * Math.cos(angle),
    y: arc.center.y + arc.radius * Math.sin(angle),
  };
}

/**
 * Distance d'un point à l'arc (et non au cercle entier) : radiale si le point est dans le
 * secteur balayé, sinon distance à l'extrémité la plus proche.
 *
 * @param point - Point.
 * @param arc - Arc.
 * @returns La distance (mm).
 */
function distanceToArc(point: IVec2, arc: IArcOrigin): number {
  const offset = vec2Sub(point, arc.center);
  const direction = Math.sign(arc.sweepAngle);
  const swept = ((((vec2Angle(offset) - arc.startAngle) * direction) % TAU) + TAU) % TAU;
  if (swept <= Math.abs(arc.sweepAngle)) {
    return Math.abs(Math.hypot(offset.x, offset.y) - arc.radius);
  }
  const start = pointAt(arc, arc.startAngle);
  const end = pointAt(arc, arc.startAngle + arc.sweepAngle);
  return Math.min(vec2Distance(point, start), vec2Distance(point, end));
}

/**
 * Écart entre un segment et l'arc qu'il est censé représenter : distance maximale des points
 * du segment à l'arc, extrémités comprises (la cubique doit commencer et finir aux
 * extrémités de l'arc).
 *
 * À utiliser pour vérifier qu'une origine d'arc (`IAnchor.arc`) décrit encore la géométrie :
 * `validateContour` signale un écart supérieur à la tolérance.
 *
 * @param segment - Segment cubique.
 * @param arc - Arc d'origine supposé.
 * @returns L'écart maximal (mm), mesuré sur 33 points du segment.
 * @example
 * ```ts
 * const anchor = path.anchors[0];
 * if (anchor.arc) arcOriginDeviation(pathSegment(path, anchor.id), anchor.arc); // ≈ 1e-6
 * ```
 * @since 0.1.0
 */
export function arcOriginDeviation(segment: ICubicBezier, arc: IArcOrigin): number {
  const endpoints = Math.max(
    vec2Distance(segment.p0, pointAt(arc, arc.startAngle)),
    vec2Distance(segment.p3, pointAt(arc, arc.startAngle + arc.sweepAngle)),
  );
  let deviation = endpoints;
  for (let index = 1; index < SAMPLES; index++) {
    deviation = Math.max(deviation, distanceToArc(bezierPoint(segment, index / SAMPLES), arc));
  }
  return deviation;
}
