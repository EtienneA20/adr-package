import { itemAt } from "../../assert";
import { anchorIndex, findPathOfAnchor, type IContour } from "../../path";
import { applyToPoint, type ILine, mirrorMatrix } from "../../transform";
import { DEFAULT_SYMMETRY_TOLERANCE } from "../../units";
import { vec2Distance } from "../../vector";

/**
 * Cherche l'ancre symétrique d'une ancre par rapport à un axe : celle dont la position est la
 * plus proche de la position miroir, à `tolerance` près, dans le contour extérieur ou un trou.
 * Une ancre posée sur l'axe est sa propre partenaire.
 *
 * À utiliser pour l'édition symétrique (un contour construit par `mirrorComplete` a une
 * partenaire pour chaque ancre) ou pour vérifier qu'une forme est symétrique.
 *
 * @param contour - Contour de la pièce.
 * @param anchorId - Ancre dont on cherche la partenaire.
 * @param axis - Axe de symétrie, dans le repère du contour.
 * @param tolerance - Écart maximal (mm). Par défaut {@link DEFAULT_SYMMETRY_TOLERANCE}.
 * @returns L'identifiant de la partenaire (l'ancre elle-même si elle est sur l'axe), ou
 * `undefined` si aucune ancre n'est assez proche.
 * @throws {@link ShapeError} `ANCHOR_NOT_FOUND` si l'ancre n'est pas dans le contour ;
 * `INVALID_ARGUMENT` si la direction de l'axe est nulle.
 * @example
 * ```ts
 * const contour = createContour(mirrorComplete(half, axis));
 * mirrorPartner(contour, contour.outer.anchors[1].id, axis); // id de l'ancre symétrique
 * ```
 * @since 0.1.0
 */
export function mirrorPartner(
  contour: IContour,
  anchorId: string,
  axis: ILine,
  tolerance: number = DEFAULT_SYMMETRY_TOLERANCE,
): string | undefined {
  // Sur le tracé extérieur par défaut : anchorIndex y lève alors ANCHOR_NOT_FOUND.
  const path = findPathOfAnchor(contour, anchorId) ?? contour.outer;
  const anchor = itemAt(path.anchors, anchorIndex(path, anchorId));
  const target = applyToPoint(mirrorMatrix(axis), anchor.position);
  let best: { readonly id: string; readonly distance: number } | undefined;
  for (const candidate of [contour.outer, ...contour.holes].flatMap((each) => each.anchors)) {
    const distance = vec2Distance(candidate.position, target);
    if (distance <= tolerance && (!best || distance < best.distance)) {
      best = { id: candidate.id, distance };
    }
  }
  return best?.id;
}
