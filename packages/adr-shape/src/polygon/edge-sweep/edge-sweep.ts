import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";
import { segmentIntersection } from "../segment-intersection";

/**
 * Côté non dégénéré d'un polygone, avec sa boîte englobante.
 *
 * @internal
 */
export interface IEdge {
  /** Début du côté. */
  readonly start: IVec2;
  /** Fin du côté. */
  readonly end: IVec2;
  /** Index du polygone parmi ceux testés ensemble (dans un contour, 0 : extérieur). */
  readonly path: number;
  /** Rang du côté parmi les côtés non dégénérés de son polygone. */
  readonly index: number;
  /** Nombre de côtés non dégénérés du polygone. */
  readonly count: number;
  /** Index du sommet de départ du côté dans le polygone d'origine. */
  readonly source: number;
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
 * Côtés d'un polygone fermé. Les côtés de longueur nulle (sommets confondus) sont écartés :
 * ils toucheraient leurs deux voisins sans être adjacents à l'autre.
 *
 * @param points - Sommets du polygone (le dernier est relié au premier).
 * @param path - Index du polygone parmi ceux testés ensemble.
 * @returns Les côtés, dans l'ordre du polygone.
 * @internal
 */
export function polygonEdges(points: readonly IVec2[], path: number): IEdge[] {
  const kept = points.flatMap((start, index) => {
    const end = itemAt(points, (index + 1) % points.length);
    return start.x === end.x && start.y === end.y ? [] : [{ start, end, source: index }];
  });
  return kept.map(({ start, end, source }, index) => ({
    start,
    end,
    path,
    index,
    count: kept.length,
    source,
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
