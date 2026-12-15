import { numberAt } from "../../assert";
import { insertPoint } from "../insert-point";
import type { TriangleMesh } from "../triangle-mesh";

/**
 * Fait d'un segment entre deux sommets une chaîne d'arêtes contraintes, par insertion de
 * milieux (récupération de segment des triangulations de Delaunay conformes : Ruppert, 1995 ;
 * Shewchuk, 2002). Tant que l'arête manque, le milieu du segment est inséré puis chaque moitié
 * est récupérée à son tour : un segment assez court finit par être une arête de Delaunay (son
 * cercle diamétral se vide). On abandonne une moitié plus courte que `2 · minLength`, ou dont
 * le milieu tombe trop près d'un sommet existant : la chaîne reste alors partielle, sans
 * triangle dégénéré.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param a - Première extrémité.
 * @param b - Seconde extrémité.
 * @param minLength - Plus courte moitié de segment acceptée (mm), aussi distance minimale
 * d'un milieu aux sommets existants.
 * @internal
 */
export function recoverSegment(mesh: TriangleMesh, a: number, b: number, minLength: number): void {
  if (mesh.hasEdge(a, b)) {
    mesh.constrain(a, b);
    return;
  }
  const [ax, ay, bx, by] = [
    numberAt(mesh.xs, a),
    numberAt(mesh.ys, a),
    numberAt(mesh.xs, b),
    numberAt(mesh.ys, b),
  ];
  if (Math.hypot(bx - ax, by - ay) < 2 * minLength) return;
  const middle = insertPoint(
    mesh,
    { x: (ax + bx) / 2, y: (ay + by) / 2 },
    mesh.triangleAt(a),
    minLength,
  );
  if (middle === undefined) return;
  recoverSegment(mesh, a, middle, minLength);
  recoverSegment(mesh, middle, b, minLength);
}
