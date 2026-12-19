import { assertPositive, itemAt } from "../../assert";
import { bezierPoint, type ICubicBezier } from "../../bezier";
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

/** Nombre maximal d'itérations de la section dorée (0,618¹⁰⁰ ≈ 1e-21). */
const MAX_ITERATIONS = 100;

/** Inverse du nombre d'or : rapport de réduction de l'intervalle à chaque itération. */
const GOLDEN = (Math.sqrt(5) - 1) / 2;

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

/** Candidat : segment, intervalle de paramètre du côté de polyligne, et distance au côté. */
interface ICandidate {
  readonly index: number;
  readonly low: number;
  readonly high: number;
  readonly distance: number;
}

/**
 * Projette `target` sur chaque côté de la polyligne et renvoie, pour chacun, le segment,
 * l'intervalle de paramètre qu'il approche et la distance au côté.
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
      low: from.t,
      high: t1,
      distance: vec2Distance(vec2Lerp(a, itemAt(points, next), u), target),
    };
  });
}

/**
 * Minimise la distance au point cherché sur un intervalle de paramètre, par section dorée
 * (Kiefer, « Sequential minimax search for a maximum », 1953). Sur la portion de courbe
 * qu'approche un côté de polyligne (presque droite), la distance est unimodale. Contrairement
 * à Newton, la méthode reste sûre là où la vitesse de la courbe s'annule (poignée nulle,
 * rebroussement), où la dérivée seconde de la distance peut devenir négative.
 *
 * @param segment - Segment.
 * @param target - Point cherché.
 * @param interval - Intervalle de paramètre `[low, high]`.
 * @param precision - Arrêt quand l'intervalle ne couvre plus que `precision` mm de courbe.
 * @returns Le meilleur paramètre trouvé.
 */
function refine(
  segment: ICubicBezier,
  target: IVec2,
  interval: readonly [number, number],
  precision: number,
): number {
  const distanceAt = (t: number): number => vec2Distance(bezierPoint(segment, t), target);
  let [a, b] = interval;
  let c = b - GOLDEN * (b - a);
  let d = a + GOLDEN * (b - a);
  let fc = distanceAt(c);
  let fd = distanceAt(d);
  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    if (vec2Distance(bezierPoint(segment, a), bezierPoint(segment, b)) < precision) break;
    if (fc < fd) {
      [b, d, fd] = [d, c, fc];
      c = b - GOLDEN * (b - a);
      fc = distanceAt(c);
    } else {
      [a, c, fc] = [c, d, fd];
      d = a + GOLDEN * (b - a);
      fd = distanceAt(d);
    }
  }
  return [a, b, (a + b) / 2].reduce((best, t) => (distanceAt(t) < distanceAt(best) ? t : best));
}

/**
 * Point d'un tracé le plus proche d'un point donné, à `precision` près (accrochage d'un
 * pointeur, insertion d'ancre au clic, distance d'un point à un bord).
 *
 * Méthode : estimation sur l'aplatissement mis en cache (`flattenPath`, tolérance
 * `DEFAULT_FLATTEN_TOLERANCE`), puis minimisation par section dorée sur l'intervalle de
 * paramètre de chaque côté de la polyligne qui peut contenir le minimum (distance au plus deux
 * tolérances de la meilleure) : un minimum proche d'un autre, ailleurs sur le tracé, n'est
 * pas manqué.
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
  // `reduce` plutôt que `Math.min(...)` : pas de `RangeError` sur un tracé de 100 000 segments.
  const nearest = candidates.reduce((low, { distance }) => Math.min(low, distance), Infinity);
  const threshold = nearest + 2 * DEFAULT_FLATTEN_TOLERANCE;
  let best = { index: 0, t: 0, point: anchors[0].position, distance: Infinity };
  for (const candidate of candidates.filter((c) => c.distance <= threshold)) {
    const segment = itemAt(segments, candidate.index);
    const t = refine(segment, point, [candidate.low, candidate.high], precision);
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
