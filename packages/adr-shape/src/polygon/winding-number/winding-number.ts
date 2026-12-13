import { itemAt } from "../../assert";
import type { IVec2 } from "../../vector";

/**
 * Indice d'enroulement d'un polygone fermé autour d'un point : non nul si le point est à
 * l'intérieur, quel que soit le sens de parcours du polygone.
 *
 * Algorithme de Sunday (« Inclusion of a point in a polygon », 2001) : on compte les côtés
 * qui croisent la demi-droite horizontale issue du point, signés par leur sens, sans
 * trigonométrie ni division.
 *
 * @param point - Point testé.
 * @param polygon - Sommets du polygone (le dernier est relié au premier).
 * @returns L'indice d'enroulement (0 : à l'extérieur).
 * @internal
 */
export function windingNumber(point: IVec2, polygon: readonly IVec2[]): number {
  let winding = 0;
  polygon.forEach((a, index) => {
    const b = itemAt(polygon, (index + 1) % polygon.length);
    const side = (b.x - a.x) * (point.y - a.y) - (point.x - a.x) * (b.y - a.y);
    if (a.y <= point.y && b.y > point.y && side > 0) winding++;
    else if (a.y > point.y && b.y <= point.y && side < 0) winding--;
  });
  return winding;
}
