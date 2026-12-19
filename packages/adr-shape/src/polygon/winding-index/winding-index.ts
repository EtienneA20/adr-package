import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";

/** Côté orienté d'un polygone. */
type Side = readonly [IVec2, IVec2];

/**
 * Prépare le calcul répété de l'indice d'enroulement d'un ensemble de polygones fermés
 * autour de points quelconques (somme des indices de chaque polygone).
 *
 * Les côtés sont rangés par tranches horizontales (environ √n tranches) : un point ne teste
 * que les côtés de sa tranche, ce qui ramène le coût d'une requête d'O(n) à O(√n) en moyenne
 * pour un contour (règle de Sunday, voir `windingNumber`).
 *
 * @param polygons - Polygones (le dernier sommet de chacun est relié au premier).
 * @returns La fonction qui donne l'indice d'enroulement en un point.
 * @internal
 */
export function windingIndex(polygons: readonly (readonly IVec2[])[]): (point: IVec2) => number {
  const sides: Side[] = polygons.flatMap((polygon) =>
    polygon.map((a, index): Side => [a, itemAt(polygon, (index + 1) % polygon.length)]),
  );
  // Boucle plutôt que `Math.min(...ys)` : pas de `RangeError` sur plus de 100 000 côtés. Chaque
  // sommet commence un côté, il suffit de lire les premières extrémités.
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [{ y }] of sides) {
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const count = Math.max(1, Math.ceil(Math.sqrt(sides.length)));
  const height = (maxY - minY) / count || 1;
  const bucketOf = (y: number): number => Math.min(count - 1, Math.floor((y - minY) / height));
  const buckets: Side[][] = Array.from({ length: count }, () => []);
  for (const side of sides) {
    const [a, b] = side;
    for (
      let bucket = bucketOf(Math.min(a.y, b.y));
      bucket <= bucketOf(Math.max(a.y, b.y));
      bucket++
    ) {
      itemAt(buckets, bucket).push(side);
    }
  }
  return (point) => {
    if (!(point.y >= minY && point.y <= maxY)) return 0;
    let winding = 0;
    for (const [a, b] of itemAt(buckets, bucketOf(point.y))) {
      const side = (b.x - a.x) * (point.y - a.y) - (point.x - a.x) * (b.y - a.y);
      if (a.y <= point.y && b.y > point.y && side > 0) winding++;
      else if (a.y > point.y && b.y <= point.y && side < 0) winding--;
    }
    return winding;
  };
}
