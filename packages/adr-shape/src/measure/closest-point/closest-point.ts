import { assertPositive, itemAt } from "../../assert";
import { bezierDerivative, bezierPoint, type ICubicBezier } from "../../bezier";
import {
  anchorIndex,
  flattenPath,
  pathSegments,
  type IFlattenedPath,
  type IPath,
  type IPathLocation,
} from "../../path";
import { DEFAULT_FLATTEN_TOLERANCE, DEFAULT_PRECISION } from "../../units";
import { vec2Distance, vec2Dot, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";
import { nonEmptyAnchors } from "../non-empty-path";
import type { IPrecisionOptions } from "../precision-options";

/** Nombre maximal d'itérations de Newton (la convergence est quadratique). */
const MAX_ITERATIONS = 16;

/**
 * Point d'un tracé le plus proche d'un point donné.
 *
 * @example
 * ```ts
 * const { location, distance } = closestPoint(path, pointer);
 * ```
 * @since 0.1.0
 */
export interface IClosestPoint {
  /** Position sur le tracé (`t = 1` est rapporté à l'ancre suivante, `t = 0`). */
  readonly location: IPathLocation;
  /** Point du tracé (mm). */
  readonly point: IVec2;
  /** Distance au point donné (mm). */
  readonly distance: number;
}

/** Candidat : segment, paramètre et distance. */
interface ICandidate {
  readonly index: number;
  readonly t: number;
  readonly distance: number;
}

/**
 * Projette `target` sur chaque côté de la polyligne et renvoie, pour chacun, le segment et le
 * paramètre estimés (interpolés entre ceux des extrémités du côté) et la distance.
 *
 * @param path - Tracé.
 * @param flat - Aplatissement du tracé.
 * @param target - Point cherché.
 * @returns Un candidat par côté de la polyligne.
 */
function polylineCandidates(path: IPath, flat: IFlattenedPath, target: IVec2): ICandidate[] {
  const { points, locations } = flat;
  const sides = flat.closed ? points.length : points.length - 1;
  return Array.from({ length: sides }, (_, j) => {
    const next = (j + 1) % points.length;
    const from = itemAt(locations, j);
    const to = itemAt(locations, next);
    const a = itemAt(points, j);
    const ab = vec2Sub(itemAt(points, next), a);
    const squared = vec2Dot(ab, ab);
    const u =
      squared === 0 ? 0 : Math.min(1, Math.max(0, vec2Dot(vec2Sub(target, a), ab) / squared));
    const t1 = to.anchorId === from.anchorId ? to.t : 1;
    return {
      index: anchorIndex(path, from.anchorId),
      t: from.t + u * (t1 - from.t),
      distance: vec2Distance(vec2Lerp(a, itemAt(points, next), u), target),
    };
  });
}

/**
 * Raffine un paramètre par la méthode de Newton sur `f(t) = (B(t) − P)·B'(t)`, dont les zéros
 * sont les pieds des perpendiculaires (Schneider, « Solving the Nearest-Point-on-Curve
 * Problem », Graphics Gems, 1990). S'arrête quand le pas déplace le point de moins de
 * `precision`, ou quand la dérivée seconde de la distance n'est plus positive.
 *
 * @param segment - Segment.
 * @param target - Point cherché.
 * @param start - Paramètre de départ.
 * @param precision - Précision visée (mm).
 * @returns Le meilleur paramètre trouvé, entre le départ et le résultat de Newton.
 */
function refine(segment: ICubicBezier, target: IVec2, start: number, precision: number): number {
  let t = start;
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    const offset = vec2Sub(bezierPoint(segment, t), target);
    const velocity = bezierDerivative(segment, t);
    const { p0, p1, p2, p3 } = segment;
    const s = 1 - t;
    const acceleration = {
      x: 6 * (s * (p2.x - 2 * p1.x + p0.x) + t * (p3.x - 2 * p2.x + p1.x)),
      y: 6 * (s * (p2.y - 2 * p1.y + p0.y) + t * (p3.y - 2 * p2.y + p1.y)),
    };
    const slope = vec2Dot(velocity, velocity) + vec2Dot(offset, acceleration);
    if (slope <= 0) break;
    const next = Math.min(1, Math.max(0, t - vec2Dot(offset, velocity) / slope));
    const moved = vec2Distance(bezierPoint(segment, next), bezierPoint(segment, t));
    t = next;
    if (moved < precision) break;
  }
  const distanceAt = (u: number): number => vec2Distance(bezierPoint(segment, u), target);
  return distanceAt(t) <= distanceAt(start) ? t : start;
}

/**
 * Point d'un tracé le plus proche d'un point donné, à `precision` près (accrochage d'un
 * pointeur, insertion d'ancre au clic, distance d'un point à un bord).
 *
 * Méthode : estimation sur l'aplatissement mis en cache (`flattenPath`, tolérance
 * `DEFAULT_FLATTEN_TOLERANCE`), puis raffinement de Newton de chaque côté de la polyligne qui
 * peut contenir le minimum (distance au plus deux tolérances de la meilleure) : un minimum
 * proche d'un autre, ailleurs sur le tracé, n'est pas manqué.
 *
 * @param path - Tracé, avec au moins une ancre.
 * @param point - Point cherché.
 * @param options - Précision visée.
 * @returns La position, le point du tracé et la distance.
 * @throws {@link ShapeError} `INVALID_PATH` si le tracé n'a aucune ancre ; `INVALID_ARGUMENT`
 * si la précision n'est pas strictement positive.
 * @example
 * ```ts
 * const hit = closestPoint(path, pointer);
 * if (hit.distance < 2) insertAnchor(path, hit.location);
 * ```
 * @since 0.1.0
 */
export function closestPoint(
  path: IPath,
  point: IVec2,
  options: IPrecisionOptions = {},
): IClosestPoint {
  const precision = options.precision ?? DEFAULT_PRECISION;
  assertPositive(precision, "precision");
  const anchors = nonEmptyAnchors(path);
  const segments = pathSegments(path);
  if (segments.length === 0) {
    const [{ id, position }] = anchors;
    return {
      location: { anchorId: id, t: 0 },
      point: position,
      distance: vec2Distance(position, point),
    };
  }
  const candidates = polylineCandidates(path, flattenPath(path), point);
  const threshold = Math.min(...candidates.map((c) => c.distance)) + 2 * DEFAULT_FLATTEN_TOLERANCE;
  let best = { index: 0, t: 0, point: anchors[0].position, distance: Infinity };
  for (const candidate of candidates.filter((c) => c.distance <= threshold)) {
    const segment = itemAt(segments, candidate.index);
    const t = refine(segment, point, candidate.t, precision);
    const found = bezierPoint(segment, t);
    const distance = vec2Distance(found, point);
    if (distance < best.distance) best = { index: candidate.index, t, point: found, distance };
  }
  const location =
    best.t === 1
      ? { anchorId: itemAt(anchors, (best.index + 1) % anchors.length).id, t: 0 }
      : { anchorId: itemAt(anchors, best.index).id, t: best.t };
  return { location, point: best.point, distance: best.distance };
}
