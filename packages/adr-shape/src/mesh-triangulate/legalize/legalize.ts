import { numberAt } from "../../assert";
import type { TriangleMesh } from "../triangle-mesh";

/** Marge relative du test du cercle : en deçà, l'arête est gardée (évite les bascules sans fin). */
const IN_CIRCLE_TOLERANCE = 1e-10;

/**
 * Double de l'aire signée du triangle (a, b, c).
 *
 * @param mesh - Triangulation.
 * @param a - Premier sommet.
 * @param b - Deuxième sommet.
 * @param c - Troisième sommet.
 * @returns Positif dans le sens trigonométrique.
 */
function orientation(mesh: TriangleMesh, a: number, b: number, c: number): number {
  const ax = numberAt(mesh.xs, a);
  const ay = numberAt(mesh.ys, a);
  return (
    (numberAt(mesh.xs, b) - ax) * (numberAt(mesh.ys, c) - ay) -
    (numberAt(mesh.ys, b) - ay) * (numberAt(mesh.xs, c) - ax)
  );
}

/**
 * Test du cercle circonscrit (Guibas et Stolfi, 1985) : `d` est-il strictement dans le cercle
 * du triangle trigonométrique (a, b, c) ? Le déterminant est comparé à la somme de ses termes en
 * valeur absolue : un point presque cocirculaire ne fait pas basculer l'arête, ce qui garantit
 * que l'algorithme de Lawson s'arrête malgré les arrondis.
 *
 * @param mesh - Triangulation.
 * @param triangle - Sommets a, b, c du triangle.
 * @param d - Point testé.
 * @returns `true` si `d` est franchement dans le cercle.
 */
function inCircle(
  mesh: TriangleMesh,
  triangle: readonly [number, number, number],
  d: number,
): boolean {
  const dx = numberAt(mesh.xs, d);
  const dy = numberAt(mesh.ys, d);
  const [a, b, c] = triangle;
  const ax = numberAt(mesh.xs, a) - dx;
  const ay = numberAt(mesh.ys, a) - dy;
  const bx = numberAt(mesh.xs, b) - dx;
  const by = numberAt(mesh.ys, b) - dy;
  const cx = numberAt(mesh.xs, c) - dx;
  const cy = numberAt(mesh.ys, c) - dy;
  const la = ax * ax + ay * ay;
  const lb = bx * bx + by * by;
  const lc = cx * cx + cy * cy;
  const determinant =
    la * (bx * cy - cx * by) + lb * (cx * ay - ax * cy) + lc * (ax * by - bx * ay);
  const magnitude =
    la * (Math.abs(bx * cy) + Math.abs(cx * by)) +
    lb * (Math.abs(cx * ay) + Math.abs(ax * cy)) +
    lc * (Math.abs(ax * by) + Math.abs(bx * ay));
  return determinant > IN_CIRCLE_TOLERANCE * magnitude;
}

/**
 * Rend localement de Delaunay les arêtes données et celles que leurs bascules exposent
 * (algorithme de Lawson, 1977). Une arête contrainte (pourtour, pli) ou du pourtour n'est
 * jamais basculée ; le résultat est la triangulation de Delaunay contrainte quand on part de
 * toutes les arêtes.
 *
 * @param mesh - Triangulation, modifiée en place.
 * @param edges - Arêtes à contrôler.
 * @internal
 */
export function legalize(mesh: TriangleMesh, edges: readonly (readonly [number, number])[]): void {
  const stack = [...edges];
  for (let edge = stack.pop(); edge !== undefined; edge = stack.pop()) {
    const [a, b] = edge;
    const first = mesh.ownerOf(a, b);
    const second = mesh.ownerOf(b, a);
    if (first === undefined || second === undefined || mesh.isConstrained(a, b)) continue;
    const c = mesh.apex(first, a);
    const d = mesh.apex(second, b);
    const convex = orientation(mesh, c, a, d) > 0 && orientation(mesh, d, b, c) > 0;
    if (!convex || !inCircle(mesh, [a, b, c], d)) continue;
    mesh.flip(a, b);
    stack.push([a, d], [d, b], [b, c], [c, a]);
  }
}
