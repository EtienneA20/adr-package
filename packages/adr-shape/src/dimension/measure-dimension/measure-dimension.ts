import { type Dimension, type IShapeDocument, resolvePlacements } from "../../document";
import { dimensionValue } from "../dimension-value";

/**
 * Valeur actuelle d'une cote (mm) : distance (directe ou projetée sur un axe) entre deux points
 * du document, longueur d'une plage de bord le long du contour, largeur ou hauteur de la boîte
 * englobante exacte d'une pièce, ou rayon (origine d'arc, sinon rayon de courbure).
 *
 * @param document - Document.
 * @param dimension - Cote (du document ou en cours de création).
 * @returns La valeur ; `Infinity` pour un rayon sur une portion droite.
 * @throws {@link ShapeError} `PART_NOT_FOUND`, `ANCHOR_NOT_FOUND` ou `NAMED_POINT_NOT_FOUND`
 * si une cible n'existe pas ; `INVALID_ARGUMENT` si la plage de bord n'existe pas ;
 * `INVALID_PARAMETER` si une position est hors du segment.
 * @example
 * ```ts
 * const length = measureDimension(document, findDimension(document, "longueur")); // 210
 * ```
 * @since 0.1.0
 */
export function measureDimension(document: IShapeDocument, dimension: Dimension): number {
  return dimensionValue(document, dimension, resolvePlacements(document));
}
