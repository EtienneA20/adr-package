import { numberAt } from "../../assert";
import { EdgeTable } from "../edge-table";
import { legalize } from "../legalize";
import type { TriangleMesh } from "../triangle-mesh";

/**
 * Longueur d'une arête.
 *
 * @param mesh - Triangulation.
 * @param a - Une extrémité.
 * @param b - L'autre.
 * @returns La longueur (mm).
 * @internal
 */
export function edgeLength(mesh: TriangleMesh, a: number, b: number): number {
  return Math.hypot(
    numberAt(mesh.xs, b) - numberAt(mesh.xs, a),
    numberAt(mesh.ys, b) - numberAt(mesh.ys, a),
  );
}

/**
 * Raffine une triangulation de Delaunay contrainte en coupant au milieu, de la plus longue à
 * la plus courte, chaque arête que `shouldSplit` désigne, puis en relégalisant autour du
 * nouveau sommet. Couper l'arête la plus longue d'abord (Rivara, 1984) garde des triangles bien
 * formés ; les passes se répètent jusqu'à ce qu'aucune arête ne soit plus désignée.
 * `shouldSplit` doit refuser les arêtes courtes, sans quoi le raffinement ne s'arrêterait pas.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param shouldSplit - Arête à couper.
 * @param settle - Appelée après chaque coupe, avec le sommet ajouté et l'arête coupée : peut
 * déplacer ce sommet (milieu d'une corde ramené sur sa courbe).
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le raffinement dépasse le nombre maximal de
 * sommets de la triangulation.
 * @internal
 */
export function refineMesh(
  mesh: TriangleMesh,
  shouldSplit: (a: number, b: number) => boolean,
  settle?: (middle: number, a: number, b: number) => void,
): void {
  // Une arête jugée bonne le reste (ses extrémités ne bougent pas) : elle n'est plus réévaluée,
  // et chaque passe ne parcourt que les arêtes autour des triangles que la précédente a changés.
  const settled = new EdgeTable();
  const keep = (a: number, b: number): boolean => {
    const low = Math.min(a, b);
    const high = Math.max(a, b);
    if (settled.has(low, high)) return false;
    if (shouldSplit(a, b)) return true;
    settled.set(low, high, 1);
    return false;
  };
  mesh.takeTouched();
  let edges = mesh.edges();
  for (;;) {
    const candidates = edges
      .filter(([a, b]) => keep(a, b))
      .map(([a, b]) => ({ a, b, length: edgeLength(mesh, a, b) }))
      .sort((first, second) => second.length - first.length);
    if (candidates.length === 0) return;
    for (const { a, b } of candidates) {
      if (!mesh.hasEdge(a, b)) continue;
      const middle = mesh.addVertex(
        (numberAt(mesh.xs, a) + numberAt(mesh.xs, b)) / 2,
        (numberAt(mesh.ys, a) + numberAt(mesh.ys, b)) / 2,
      );
      const outer = mesh.split(a, b, middle);
      settle?.(middle, a, b);
      legalize(mesh, outer);
    }
    edges = mesh.edgesAround(mesh.takeTouched());
  }
}
