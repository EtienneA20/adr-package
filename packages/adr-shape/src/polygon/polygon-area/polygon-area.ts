import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";

/**
 * Aire signée d'un polygone (formule du lacet) : positive dans le sens trigonométrique.
 *
 * @param polygon - Sommets (le dernier est relié au premier).
 * @returns L'aire signée (mm²).
 * @internal
 */
export function polygonArea(polygon: readonly IVec2[]): number {
  let twice = 0;
  polygon.forEach((a, index) => {
    const b = itemAt(polygon, (index + 1) % polygon.length);
    twice += a.x * b.y - b.x * a.y;
  });
  return twice / 2;
}
