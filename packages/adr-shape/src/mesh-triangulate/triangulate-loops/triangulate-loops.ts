import earcut from "earcut";

import { numberAt } from "../../assert";
import type { IVec2 } from "../../vector";
import { legalize } from "../legalize";
import { TriangleMesh } from "../triangle-mesh";

/**
 * Triangulation d'un contour, avec le premier sommet de chaque boucle (pour parcourir le
 * pourtour final avec `nextOnBoundary`).
 *
 * @internal
 */
export interface ITriangulatedLoops {
  /** Triangulation de Delaunay contrainte du contour. */
  readonly mesh: TriangleMesh;
  /** Premier sommet de chaque boucle, extérieur d'abord. */
  readonly loopStarts: readonly number[];
}

/**
 * Remet dans la triangulation les sommets du pourtour qu'earcut a écartés (points alignés ou
 * confondus avec leurs voisins) : chacun coupe l'arête du pourtour qui le contient, pour que
 * le pourtour garde tous les sommets des flancs (sinon le maillage ne serait pas étanche).
 *
 * @param mesh - Triangulation, pourtour déjà repéré.
 * @param loop - Sommets d'une boucle, dans l'ordre du pourtour.
 * @param used - Sommets présents dans un triangle.
 */
function restoreDropped(
  mesh: TriangleMesh,
  loop: readonly number[],
  used: ReadonlySet<number>,
): void {
  const first = loop.findIndex((vertex) => used.has(vertex));
  if (first < 0) return;
  let previous = numberAt(loop, first);
  for (let step = 1; step <= loop.length; step++) {
    const vertex = numberAt(loop, (first + step) % loop.length);
    if (used.has(vertex)) {
      previous = vertex;
      continue;
    }
    mesh.split(previous, mesh.nextOnBoundary(previous), vertex);
    previous = vertex;
  }
}

/**
 * Triangule un contour (une boucle extérieure dans le sens trigonométrique, puis ses trous dans
 * le sens horaire) avec earcut (Agafonkin, découpage d'oreilles), puis le rend de Delaunay
 * contraint par bascules de Lawson : les triangles d'earcut, souvent en éventail, deviennent
 * aussi équilatéraux que le pourtour le permet, ce qui rend le raffinement efficace.
 *
 * @param loops - Boucles, sans point répété à la fin ni deux points consécutifs confondus.
 * @param maxVertices - Nombre maximal de sommets de la triangulation.
 * @returns La triangulation et le premier sommet de chaque boucle.
 * @internal
 */
export function triangulateLoops(
  loops: readonly (readonly IVec2[])[],
  maxVertices?: number,
): ITriangulatedLoops {
  const mesh = new TriangleMesh(maxVertices);
  const ids = loops.map((loop) => loop.map(({ x, y }) => mesh.addVertex(x, y)));
  const coordinates = loops.flatMap((loop) => loop.flatMap(({ x, y }) => [x, y]));
  const holeIndices: number[] = [];
  let count = 0;
  loops.forEach((loop, index) => {
    if (index > 0) holeIndices.push(count);
    count += loop.length;
  });
  const triangles = earcut(coordinates, holeIndices);
  const used = new Set(triangles);
  // earcut rend toujours ses triangles dans le sens trigonométrique (y vers le haut), quel que
  // soit le sens des boucles reçues : ils s'ajoutent tels quels.
  for (let corner = 0; corner < triangles.length; corner += 3) {
    mesh.addTriangle(
      numberAt(triangles, corner),
      numberAt(triangles, corner + 1),
      numberAt(triangles, corner + 2),
    );
  }
  mesh.markBoundary();
  for (const loop of ids) restoreDropped(mesh, loop, used);
  legalize(mesh, mesh.edges());
  return { mesh, loopStarts: ids.map((loop) => numberAt(loop, 0)) };
}
