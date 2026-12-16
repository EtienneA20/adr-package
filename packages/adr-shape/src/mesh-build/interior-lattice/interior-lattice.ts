import { itemAt } from "../../assert";
import { createDistanceField } from "../../mesh-field";
import { insertPoint, type TriangleMesh } from "../../mesh-triangulate";
import { windingIndex } from "../../polygon";
import type { IVec2 } from "../../vector";

/**
 * Abscisses d'une rangée du réseau, parcourue en serpentin (une rangée sur deux à l'envers) :
 * chaque point est voisin du précédent, la marche qui le place reste courte.
 *
 * @param row - Numéro de rangée.
 * @param from - Abscisse minimale.
 * @param to - Abscisse maximale.
 * @param spacing - Pas (mm).
 * @returns Les abscisses, dans l'ordre d'insertion.
 */
function rowAbscissas(row: number, from: number, to: number, spacing: number): number[] {
  const shift = row % 2 === 0 ? spacing / 2 : spacing;
  const xs = Array.from(
    { length: Math.max(0, Math.ceil((to - from - shift) / spacing)) },
    (_, index) => from + shift + index * spacing,
  );
  return row % 2 === 0 ? xs : xs.reverse();
}

/**
 * Sème l'intérieur du contour d'un réseau triangulaire régulier de pas `spacing`, inséré point
 * par point (insertion de Lawson). Les triangles intérieurs sont ainsi presque équilatéraux,
 * de côté `spacing`, d'emblée : bien moins de travail que de couper au milieu, passe après
 * passe, les longues arêtes de la triangulation initiale. Les points à moins d'un demi-pas du
 * pourtour sont omis (pas de triangles écrasés contre le bord).
 *
 * @param mesh - Triangulation du contour, modifiée en place.
 * @param loops - Boucles du contour (extérieur d'abord, trous en sens horaire).
 * @param spacing - Pas du réseau (mm).
 * @internal
 */
export function seedInteriorLattice(
  mesh: TriangleMesh,
  loops: readonly (readonly IVec2[])[],
  spacing: number,
): void {
  const winding = windingIndex(loops);
  const nearBoundary = createDistanceField(
    loops.map((points) => ({ points, closed: true })),
    spacing / 2,
  );
  const outer = itemAt(loops, 0);
  const xs = outer.map(({ x }) => x);
  const ys = outer.map(({ y }) => y);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const rowStep = (spacing * Math.sqrt(3)) / 2;
  let start = 0;
  for (let row = 0; minY + (row + 0.5) * rowStep < maxY; row++) {
    const y = minY + (row + 0.5) * rowStep;
    for (const x of rowAbscissas(row, minX, maxX, spacing)) {
      const point = { x, y };
      if (winding(point) === 0 || nearBoundary(x, y) < Infinity) continue;
      const vertex = insertPoint(mesh, point, start, spacing / 4);
      if (vertex !== undefined) start = mesh.triangleAt(vertex);
    }
  }
}
