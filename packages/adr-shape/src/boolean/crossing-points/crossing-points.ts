import { itemAt } from "../../assert";
import { bezierDerivative, bezierPoint } from "../../bezier";
import { closestPoint } from "../../measure";
import {
  anchorIndex,
  flattenPath,
  pathSegments,
  samplePath,
  type IPath,
  type IPathLocation,
} from "../../path";
import { findCrossings, polygonEdges, type IEdge } from "../../polygon";
import { EPSILON } from "../../units";
import {
  vec2Add,
  vec2Cross,
  vec2Distance,
  vec2Dot,
  vec2Scale,
  vec2Sub,
  type IVec2,
} from "../../vector";

/**
 * Distance (mm) sous laquelle deux points, ou deux bords, sont confondus : deux cubiques qui
 * approchent le même cercle avec des ancres différentes s'écartent d'un micromètre.
 *
 * @internal
 */
export const JOIN_TOLERANCE = 0.002;

/** Aplatissement qui sert à repérer les croisements, ensuite affinés sur les courbes (mm). */
const FLATTEN_TOLERANCE = 0.005;

/** Précision des croisements (mm). */
const PRECISION = 1e-7;

/** Affinages successifs d'un croisement : la méthode de Newton double les décimales justes. */
const REFINEMENTS = 6;

/**
 * Point commun de deux tracés.
 *
 * @internal
 */
export interface ICrossingPoint {
  /** Position sur le premier tracé. */
  readonly onA: IPathLocation;
  /** Position sur le second tracé. */
  readonly onB: IPathLocation;
}

/**
 * Tracé réduit au segment qui part d'une ancre, pour y projeter un point sans risquer de sauter
 * sur une autre partie du tracé.
 *
 * @param path - Tracé fermé.
 * @param anchorId - Ancre de départ du segment.
 * @returns Le tracé ouvert de deux ancres.
 */
function segmentPath(path: IPath, anchorId: string): IPath {
  const index = anchorIndex(path, anchorId);
  const next = itemAt(path.anchors, (index + 1) % path.anchors.length);
  return { anchors: [itemAt(path.anchors, index), next], closed: false };
}

/**
 * Projette un point sur un segment. La section dorée de `closestPoint` s'arrête à la racine
 * carrée de la précision machine : un pas de Newton rend les positions exactes.
 *
 * @param path - Tracé d'un seul segment.
 * @param target - Point.
 * @returns La position.
 */
function project(path: IPath, target: IVec2): IPathLocation {
  const { location } = closestPoint(path, target, { precision: PRECISION });
  const segment = itemAt(pathSegments(path), 0);
  const { t } = location;
  const speed = bezierDerivative(segment, t);
  const gap = vec2Sub(target, bezierPoint(segment, t));
  const next = t + vec2Dot(gap, speed) / Math.max(vec2Dot(speed, speed), EPSILON);
  // Une extrémité (ancre d'arrivée comprise, rapportée à t = 0) est déjà exacte.
  return t > 0 && next > 0 && next < 1 ? { ...location, t: next } : location;
}

/**
 * Affine un croisement repéré sur les polylignes : à chaque tour, on croise les tangentes et on
 * projette leur point commun sur chaque courbe. La projection reste sûre là où la vitesse de la
 * courbe s'annule (poignée nulle), où un Newton sur les paramètres n'avancerait plus.
 *
 * @param a - Premier segment.
 * @param b - Second segment.
 * @param crossing - Positions approchées.
 * @returns Les positions affinées, ou `undefined` si les courbes ne se touchent pas.
 */
function refine(a: IPath, b: IPath, crossing: ICrossingPoint): ICrossingPoint | undefined {
  let { onA, onB } = crossing;
  for (let turn = 0; turn < REFINEMENTS; turn++) {
    const p = samplePath(a, onA);
    const q = samplePath(b, onB);
    const gap = vec2Sub(q.point, p.point);
    const sine = vec2Cross(p.tangent, q.tangent);
    // Tangentes parallèles (contact) : la projection d'une courbe sur l'autre suffit.
    const step = Math.abs(sine) < 1e-6 ? vec2Dot(gap, p.tangent) : vec2Cross(gap, q.tangent) / sine;
    const target = vec2Add(p.point, vec2Scale(p.tangent, step));
    onA = project(a, target);
    onB = project(b, target);
  }
  const distance = vec2Distance(samplePath(a, onA).point, samplePath(b, onB).point);
  return distance <= JOIN_TOLERANCE ? { onA, onB } : undefined;
}

/**
 * Position approchée d'un croisement sur le côté d'une polyligne.
 *
 * @param flat - Aplatissement du tracé.
 * @param edge - Côté.
 * @returns La position du début du côté.
 */
function locationOf(flat: ReturnType<typeof flattenPath>, edge: IEdge): IPathLocation {
  return itemAt(flat.locations, edge.source);
}

/**
 * Points communs de deux tracés fermés : croisements des courbes, et ancres de l'un posées sur
 * l'autre (bords superposés, sommet qui touche un côté).
 *
 * @param a - Premier tracé.
 * @param b - Second tracé.
 * @returns Les points communs.
 * @internal
 */
export function crossingPoints(a: IPath, b: IPath): ICrossingPoint[] {
  const flatA = flattenPath(a, { tolerance: FLATTEN_TOLERANCE });
  const flatB = flattenPath(b, { tolerance: FLATTEN_TOLERANCE });
  const edges = [...polygonEdges(flatA.points, 0), ...polygonEdges(flatB.points, 1)];
  const crossings = findCrossings(edges).flatMap(({ first, second }) => {
    if (first.path === second.path) return [];
    const [edgeA, edgeB] = first.path === 0 ? [first, second] : [second, first];
    const rough = { onA: locationOf(flatA, edgeA), onB: locationOf(flatB, edgeB) };
    const segmentA = segmentPath(a, rough.onA.anchorId);
    const segmentB = segmentPath(b, rough.onB.anchorId);
    return refine(segmentA, segmentB, rough) ?? [];
  });
  const touching = (path: IPath, other: IPath): { own: IPathLocation; other: IPathLocation }[] =>
    path.anchors.flatMap(({ id, position }) => {
      const found = closestPoint(other, position, { precision: PRECISION });
      return found.distance <= JOIN_TOLERANCE
        ? [{ own: { anchorId: id, t: 0 }, other: found.location }]
        : [];
    });
  return [
    ...crossings,
    ...touching(a, b).map(({ own, other }) => ({ onA: own, onB: other })),
    ...touching(b, a).map(({ own, other }) => ({ onA: other, onB: own })),
  ];
}
