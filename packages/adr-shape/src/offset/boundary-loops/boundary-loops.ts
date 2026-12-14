import { itemAt, valueOf } from "../../assert";
import { findCrossings, polygonEdges, windingIndex, type IEdge } from "../../polygon";
import {
  vec2Add,
  vec2Cross,
  vec2Distance,
  vec2Dot,
  vec2Lerp,
  vec2Scale,
  vec2Sub,
  type IVec2,
} from "../../vector";

/**
 * Décalage maximal des points de test de part et d'autre d'un morceau de côté (mm). Il est
 * réduit au quart de la longueur du morceau : un point de test plus éloigné qu'un minuscule
 * morceau n'est long sortirait de son voisinage et le classerait mal.
 */
const PROBE = 1e-6;

/** Morceau de côté entre deux points de découpe consécutifs. */
type Piece = readonly [IVec2, IVec2];

/**
 * Clé exacte d'un point : les points de découpe sont partagés par les deux côtés qui se
 * croisent, et les sommets par leurs deux côtés, d'où des coordonnées identiques.
 *
 * @param point - Point.
 * @returns La clé.
 */
function keyOf(point: IVec2): string {
  return `${String(point.x)}:${String(point.y)}`;
}

/**
 * Découpe chaque côté aux points où il croise un autre côté.
 *
 * @param edges - Côtés de tous les polygones.
 * @returns Les morceaux, orientés comme leur côté.
 */
function splitEdges(edges: readonly IEdge[]): Piece[] {
  const cuts = new Map<IEdge, IVec2[]>(edges.map((edge) => [edge, []]));
  for (const { first, second, point } of findCrossings(edges)) {
    valueOf(cuts, first).push(point);
    valueOf(cuts, second).push(point);
  }
  return edges.flatMap((edge) => {
    const direction = vec2Sub(edge.end, edge.start);
    const along = (point: IVec2): number => vec2Dot(vec2Sub(point, edge.start), direction);
    const inner = valueOf(cuts, edge).sort((a, b) => along(a) - along(b));
    const points = [edge.start, ...inner, edge.end];
    return points.slice(1).flatMap((end, index): Piece[] => {
      const start = itemAt(points, index);
      return start.x === end.x && start.y === end.y ? [] : [[start, end]];
    });
  });
}

/**
 * Enchaîne les morceaux gardés en boucles fermées. À un sommet où plusieurs morceaux
 * repartent (deux régions qui se touchent), on prend le virage le plus à gauche : chaque
 * boucle entoure une seule région, laissée à sa gauche.
 *
 * @param pieces - Morceaux de frontière, région à gauche.
 * @returns Les boucles, comme suites de sommets.
 */
function linkLoops(pieces: readonly Piece[]): IVec2[][] {
  const outgoing = new Map<string, Piece[]>(
    pieces.flatMap(([start, end]) => [
      [keyOf(start), []],
      [keyOf(end), []],
    ]),
  );
  for (const piece of pieces) valueOf(outgoing, keyOf(piece[0])).push(piece);
  const used = new Set<Piece>();
  const loops: IVec2[][] = [];
  for (const first of pieces) {
    if (used.has(first)) continue;
    const loop: IVec2[] = [];
    let piece: Piece | undefined = first;
    while (piece) {
      used.add(piece);
      loop.push(piece[0]);
      const heading = vec2Sub(piece[1], piece[0]);
      const turn = (next: Piece): number => {
        const direction = vec2Sub(next[1], next[0]);
        return Math.atan2(vec2Cross(heading, direction), vec2Dot(heading, direction));
      };
      const candidates: Piece[] = valueOf(outgoing, keyOf(piece[1])).filter(
        (next) => !used.has(next),
      );
      piece = candidates.sort((a, b) => turn(b) - turn(a))[0];
    }
    loops.push(loop);
  }
  return loops;
}

/**
 * Frontière de la région d'indice d'enroulement strictement positif d'un ensemble de
 * polygones qui se recoupent (Chen et McMains, 2005) : les côtés sont découpés à leurs
 * croisements, et un morceau est gardé si l'enroulement est positif juste à sa gauche et nul
 * ou négatif juste à sa droite ; les morceaux gardés sont enchaînés en boucles, région à
 * gauche (extérieurs dans le sens trigonométrique, trous dans le sens horaire).
 *
 * @param polygons - Polygones bruts (par exemple issus de `rawOffset`).
 * @returns Les boucles de la frontière.
 * @internal
 */
export function boundaryLoops(polygons: readonly (readonly IVec2[])[]): IVec2[][] {
  const edges = polygons.flatMap((polygon, index) => polygonEdges(polygon, index));
  const winding = windingIndex(polygons);
  const kept = splitEdges(edges).filter(([start, end]) => {
    const middle = vec2Lerp(start, end, 0.5);
    // Pas de vec2Normalize : il annule les vecteurs plus courts qu'EPSILON, or un morceau
    // peut mesurer moins d'un nanomètre.
    const length = vec2Distance(start, end);
    const normal = vec2Scale(vec2Sub(end, start), Math.min(PROBE, length / 4) / length);
    const left = vec2Add(middle, { x: -normal.y, y: normal.x });
    const right = vec2Add(middle, { x: normal.y, y: -normal.x });
    return winding(left) > 0 && winding(right) <= 0;
  });
  return linkLoops(kept);
}
