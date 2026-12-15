import { numberAt } from "../../assert";
import type { IVec2 } from "../../vector";
import { legalize } from "../legalize";
import type { TriangleMesh } from "../triangle-mesh";

/** Distance (mm) sous laquelle un point est sur une arête. */
const ON_EDGE = 1e-9;

/** Pas au plus d'une marche : bien au-delà du chemin le plus long d'une triangulation réelle. */
const WALK_LIMIT = 100_000;

/** Marche bloquée par le pourtour. */
const BLOCKED = -1;

/**
 * Distance signée d'un point à la droite p → q, positive à gauche.
 *
 * @param mesh - Triangulation.
 * @param edge - Arête (p, q).
 * @param point - Point.
 * @returns La distance signée (mm).
 */
function signedDistance(mesh: TriangleMesh, edge: readonly [number, number], point: IVec2): number {
  const px = numberAt(mesh.xs, edge[0]);
  const py = numberAt(mesh.ys, edge[0]);
  const dx = numberAt(mesh.xs, edge[1]) - px;
  const dy = numberAt(mesh.ys, edge[1]) - py;
  return (dx * (point.y - py) - dy * (point.x - px)) / Math.hypot(dx, dy);
}

/**
 * Un pas de marche : le triangle voisin par le premier côté dont le point est à droite, le
 * triangle lui-même s'il contient le point, ou `BLOCKED` si ce côté est sur le pourtour. Le
 * premier côté examiné tourne d'un pas à l'autre : la marche ne boucle pas sur une
 * triangulation qui n'est pas de Delaunay (Devillers, Pion et Teillaud, 2002).
 *
 * @param mesh - Triangulation.
 * @param triangle - Triangle courant.
 * @param point - Point cherché.
 * @param rotation - Premier côté examiné (0, 1 ou 2).
 * @returns Le triangle suivant.
 */
function walkStep(mesh: TriangleMesh, triangle: number, point: IVec2, rotation: number): number {
  const corners = mesh.vertices(triangle);
  for (let k = 0; k < 3; k++) {
    const p = numberAt(corners, (k + rotation) % 3);
    const q = numberAt(corners, (k + rotation + 1) % 3);
    if (signedDistance(mesh, [p, q], point) < -ON_EDGE) return mesh.ownerOf(q, p) ?? BLOCKED;
  }
  return triangle;
}

/**
 * Triangle qui contient un point, trouvé en marchant depuis un triangle de départ.
 *
 * @param mesh - Triangulation.
 * @param point - Point (mm).
 * @param start - Triangle de départ, de préférence proche du point.
 * @param limit - Nombre de pas au plus.
 * @returns Le triangle, ou `undefined` si la marche sort du domaine (point hors du contour ou
 * caché derrière un trou) ou dépasse la limite.
 * @internal
 */
export function locatePoint(
  mesh: TriangleMesh,
  point: IVec2,
  start: number,
  limit = WALK_LIMIT,
): number | undefined {
  let triangle = start;
  for (let step = 0; step < limit; step++) {
    const next = walkStep(mesh, triangle, point, step % 3);
    if (next === BLOCKED) return undefined;
    if (next === triangle) return triangle;
    triangle = next;
  }
  return undefined;
}

/**
 * Insère un point dans une triangulation de Delaunay contrainte (insertion incrémentale de
 * Lawson) : le triangle qui le contient est découpé en trois (ou l'arête qui le porte en
 * deux), puis les côtés sont relégalisés.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param point - Point (mm).
 * @param start - Triangle de départ de la recherche.
 * @param minDistance - Distance minimale aux sommets du triangle trouvé (mm) : plus près, le
 * point n'est pas inséré (triangles dégénérés).
 * @returns Le sommet inséré, ou `undefined` si le point est hors d'atteinte ou trop proche
 * d'un sommet.
 * @internal
 */
export function insertPoint(
  mesh: TriangleMesh,
  point: IVec2,
  start: number,
  minDistance: number,
): number | undefined {
  const triangle = locatePoint(mesh, point, start);
  if (triangle === undefined) return undefined;
  const corners = mesh.vertices(triangle);
  const near = corners.some(
    (vertex) =>
      Math.hypot(numberAt(mesh.xs, vertex) - point.x, numberAt(mesh.ys, vertex) - point.y) <
      minDistance,
  );
  if (near) return undefined;
  const vertex = mesh.addVertex(point.x, point.y);
  const edges: [number, number][] = [
    [numberAt(corners, 0), numberAt(corners, 1)],
    [numberAt(corners, 1), numberAt(corners, 2)],
    [numberAt(corners, 2), numberAt(corners, 0)],
  ];
  const onEdge = edges.find((edge) => Math.abs(signedDistance(mesh, edge, point)) <= ON_EDGE);
  legalize(
    mesh,
    onEdge ? mesh.split(onEdge[0], onEdge[1], vertex) : mesh.splitTriangle(triangle, vertex),
  );
  return vertex;
}
