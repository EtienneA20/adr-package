import { itemAt } from "../../assert";
import type { IFlattenedPath, IPathLocation } from "../../path";
import type { IVec2 } from "../../vector";
import { segmentIntersection } from "../segment-intersection";

/**
 * Côté non dégénéré de la polyligne d'un tracé fermé, avec sa boîte englobante.
 *
 * @internal
 */
export interface IEdge {
  /** Début du côté. */
  readonly start: IVec2;
  /** Fin du côté. */
  readonly end: IVec2;
  /** Index du tracé dans le contour (0 : extérieur). */
  readonly path: number;
  /** Rang du côté parmi les côtés non dégénérés de son tracé. */
  readonly index: number;
  /** Nombre de côtés non dégénérés du tracé. */
  readonly count: number;
  /** Position du début du côté sur le tracé. */
  readonly location: IPathLocation;
  /** Abscisse minimale. */
  readonly minX: number;
  /** Abscisse maximale. */
  readonly maxX: number;
  /** Ordonnée minimale. */
  readonly minY: number;
  /** Ordonnée maximale. */
  readonly maxY: number;
}

/**
 * Point commun de deux côtés non adjacents.
 *
 * @internal
 */
export interface ICrossing {
  /** Premier côté. */
  readonly first: IEdge;
  /** Second côté. */
  readonly second: IEdge;
  /** Point commun. */
  readonly point: IVec2;
}

/**
 * Côtés d'un tracé fermé aplati. Les côtés de longueur nulle (ancres confondues) sont
 * écartés : ils toucheraient leurs deux voisins sans être adjacents à l'autre.
 *
 * @param flat - Aplatissement d'un tracé fermé.
 * @param path - Index du tracé dans le contour.
 * @returns Les côtés, dans l'ordre du tracé.
 * @internal
 */
export function pathEdges(flat: IFlattenedPath, path: number): IEdge[] {
  const { points, locations } = flat;
  const kept = points.flatMap((start, index) => {
    const end = itemAt(points, (index + 1) % points.length);
    return start.x === end.x && start.y === end.y
      ? []
      : [{ start, end, location: itemAt(locations, index) }];
  });
  return kept.map(({ start, end, location }, index) => ({
    start,
    end,
    path,
    index,
    count: kept.length,
    location,
    minX: Math.min(start.x, end.x),
    maxX: Math.max(start.x, end.x),
    minY: Math.min(start.y, end.y),
    maxY: Math.max(start.y, end.y),
  }));
}

/**
 * Deux côtés consécutifs d'un même tracé (fermeture comprise) : leur extrémité commune n'est
 * pas une intersection.
 *
 * @param a - Premier côté.
 * @param b - Second côté.
 * @returns `true` si les côtés sont adjacents.
 */
function adjacent(a: IEdge, b: IEdge): boolean {
  if (a.path !== b.path) return false;
  const gap = Math.abs(a.index - b.index);
  return gap === 1 || gap === a.count - 1;
}

/**
 * Points communs entre côtés non adjacents, par balayage et élagage (« sweep and prune ») :
 * les côtés sont triés par abscisse minimale, et chacun n'est testé que contre les côtés
 * encore actifs (dont l'intervalle en x chevauche le sien) et qui le chevauchent en y. Coût
 * O(n log n + n·a), où a est le nombre moyen de côtés actifs, faible pour un contour.
 *
 * @param edges - Côtés de tous les tracés.
 * @returns Les croisements (un par paire de côtés sécants).
 * @internal
 */
export function findCrossings(edges: readonly IEdge[]): ICrossing[] {
  const sorted = [...edges].sort((a, b) => a.minX - b.minX);
  let active: IEdge[] = [];
  const crossings: ICrossing[] = [];
  for (const edge of sorted) {
    active = active.filter((other) => other.maxX >= edge.minX);
    for (const other of active) {
      if (other.maxY < edge.minY || other.minY > edge.maxY || adjacent(edge, other)) continue;
      const point = segmentIntersection(other.start, other.end, edge.start, edge.end);
      if (point) crossings.push({ first: other, second: edge, point });
    }
    active.push(edge);
  }
  return crossings;
}
