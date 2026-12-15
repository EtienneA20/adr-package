import { defined, itemAt } from "../../assert";
import type { IMeshData } from "../../mesh-data";
import { polygonArea } from "../../polygon";
import type { IVec2 } from "../../vector";

/**
 * Plan de coupe vertical : contient la droite passant par `origin` de direction `direction`.
 *
 * @internal
 */
export interface ICutPlane {
  /** Point de la trace du plan (repère de la pièce). */
  readonly origin: IVec2;
  /** Direction unitaire de la trace. */
  readonly direction: IVec2;
}

/** Sommets soudés : côté du plan, abscisse le long de la trace et cote de chacun. */
interface IWeldedVertices {
  /** Identifiant soudé de chaque sommet du maillage. */
  readonly ids: Uint32Array;
  /** Distance signée au plan (positive à gauche de la trace). */
  readonly side: Float64Array;
  /** Abscisse le long de la trace, depuis `origin`. */
  readonly along: Float64Array;
  /** Cote. */
  readonly height: Float64Array;
}

/**
 * Soude les sommets par position (ceux qui sont dédoublés pour les normales ou les
 * coordonnées de texture partagent leur identifiant, ce qui referme les polygones de coupe) et
 * les place par rapport au plan.
 *
 * @param mesh - Maillage.
 * @param plane - Plan de coupe.
 * @returns Les sommets soudés.
 */
function weld(mesh: IMeshData, plane: ICutPlane): IWeldedVertices {
  const { origin, direction } = plane;
  const byPosition = new Map<string, number>();
  const ids = new Uint32Array(mesh.positions.length / 3);
  const values: number[][] = [[], [], []];
  for (let vertex = 0; vertex < ids.length; vertex++) {
    const [x, y, z] = mesh.positions.subarray(3 * vertex, 3 * vertex + 3);
    const key = `${String(x)},${String(y)},${String(z)}`;
    let id = byPosition.get(key);
    if (id === undefined) {
      id = byPosition.size;
      byPosition.set(key, id);
      const [dx, dy] = [Number(x) - origin.x, Number(y) - origin.y];
      itemAt(values, 0).push(dy * direction.x - dx * direction.y);
      itemAt(values, 1).push(dx * direction.x + dy * direction.y);
      itemAt(values, 2).push(Number(z));
    }
    ids[vertex] = id;
  }
  const [side, along, height] = values.map((list) => Float64Array.from(list)) as [
    Float64Array,
    Float64Array,
    Float64Array,
  ];
  return { ids, side, along, height };
}

/** Graphe des segments de coupe, indexé par arête coupée (`min · n + max`). */
interface ICutGraph {
  /** Point de coupe de chaque arête (abscisse le long de la trace, cote). */
  readonly points: Map<number, IVec2>;
  /** Arêtes coupées reliées à chaque arête coupée par un triangle (deux dans un maillage fermé). */
  readonly links: Map<number, number[]>;
}

/**
 * Relie deux arêtes coupées par le même triangle.
 *
 * @param graph - Graphe.
 * @param a - Première arête.
 * @param b - Seconde arête.
 */
function link(graph: ICutGraph, a: number, b: number): void {
  for (const [from, to] of [
    [a, b],
    [b, a],
  ] as const) {
    const list = graph.links.get(from);
    if (list) list.push(to);
    else graph.links.set(from, [to]);
  }
}

/**
 * Ajoute au graphe les arêtes d'un triangle qui traversent le plan.
 *
 * @param graph - Graphe.
 * @param vertices - Sommets soudés.
 * @param triangle - Identifiants soudés des trois sommets.
 */
function cutTriangle(
  graph: ICutGraph,
  vertices: IWeldedVertices,
  triangle: readonly [number, number, number],
): void {
  const { side, along, height } = vertices;
  const count = side.length;
  const cut: number[] = [];
  triangle.forEach((p, index) => {
    const q = itemAt(triangle, (index + 1) % 3);
    const [sp, sq] = [itemAt(side, p), itemAt(side, q)];
    // Un sommet sur le plan compte du côté positif : chaque triangle est coupé 0 ou 2 fois.
    if (sp >= 0 === sq >= 0) return;
    const key = Math.min(p, q) * count + Math.max(p, q);
    if (!graph.points.has(key)) {
      const t = sp / (sp - sq);
      graph.points.set(key, {
        x: itemAt(along, p) + (itemAt(along, q) - itemAt(along, p)) * t,
        y: itemAt(height, p) + (itemAt(height, q) - itemAt(height, p)) * t,
      });
    }
    cut.push(key);
  });
  if (cut.length === 2) link(graph, itemAt(cut, 0), itemAt(cut, 1));
}

/**
 * Parcourt les boucles du graphe de coupe et les oriente dans le sens trigonométrique.
 *
 * @param graph - Graphe d'un maillage fermé.
 * @returns Les polygones.
 */
function loopsOf(graph: ICutGraph): IVec2[][] {
  const visited = new Set<number>();
  const polygons: IVec2[][] = [];
  for (const start of graph.links.keys()) {
    if (visited.has(start)) continue;
    const polygon: IVec2[] = [];
    let [previous, current] = [-1, start];
    do {
      visited.add(current);
      polygon.push(defined(graph.points.get(current), "point de coupe"));
      const links = defined(graph.links.get(current), "arêtes coupées voisines");
      const next = itemAt(links, 0) === previous ? itemAt(links, 1) : itemAt(links, 0);
      [previous, current] = [current, next];
    } while (current !== start);
    polygons.push(polygonArea(polygon) < 0 ? polygon.reverse() : polygon);
  }
  return polygons;
}

/**
 * Coupe un maillage fermé par un plan vertical : chaque triangle qui traverse le plan donne un
 * segment, et les segments, reliés par leurs arêtes communes, se referment en polygones.
 *
 * @param mesh - Maillage fermé.
 * @param plane - Plan de coupe.
 * @returns Les polygones, dans le sens trigonométrique : x = abscisse le long de la trace
 * depuis `origin`, y = cote.
 * @internal
 */
export function sliceMesh(mesh: IMeshData, plane: ICutPlane): IVec2[][] {
  const vertices = weld(mesh, plane);
  const graph: ICutGraph = { points: new Map(), links: new Map() };
  const { ids } = vertices;
  for (let corner = 0; corner < mesh.indices.length; corner += 3) {
    cutTriangle(graph, vertices, [
      itemAt(ids, itemAt(mesh.indices, corner)),
      itemAt(ids, itemAt(mesh.indices, corner + 1)),
      itemAt(ids, itemAt(mesh.indices, corner + 2)),
    ]);
  }
  return loopsOf(graph);
}
