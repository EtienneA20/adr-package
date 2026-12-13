import { itemAt } from "../../assert";
import { EOrientation, pathOrientation } from "../../measure";
import type { IAnchor, IArcOrigin, IContour, IPath } from "../../path";
import { withoutArc } from "../update-anchor";

/**
 * Arc parcouru en sens inverse : même cercle, départ à l'ancienne fin, balayage opposé.
 *
 * @param arc - Origine d'arc.
 * @returns L'origine d'arc inversée.
 */
function reverseArc(arc: IArcOrigin): IArcOrigin {
  return { ...arc, startAngle: arc.startAngle + arc.sweepAngle, sweepAngle: -arc.sweepAngle };
}

/**
 * Inverse le sens de parcours d'un tracé : ancres en ordre inverse, poignées entrante et
 * sortante échangées. La forme est inchangée ; chaque origine d'arc est inversée et passe à
 * l'ancre qui commence désormais son segment.
 *
 * @param path - Tracé.
 * @returns Le tracé inversé.
 * @example
 * ```ts
 * const clockwise = reversePath(createCirclePath(vec2(0, 0), 10));
 * ```
 * @since 0.1.0
 */
export function reversePath(path: IPath): IPath {
  const { anchors } = path;
  const count = anchors.length;
  const reversed = [...anchors].reverse().map((anchor, rank): IAnchor => {
    const old = count - 1 - rank;
    // Le segment qui part maintenant de cette ancre était le segment entrant, porté par
    // l'ancre précédente de l'ancien ordre.
    const source = old > 0 || path.closed ? itemAt(anchors, (old - 1 + count) % count) : undefined;
    const plain = withoutArc({ ...anchor, handleIn: anchor.handleOut, handleOut: anchor.handleIn });
    return source?.arc ? { ...plain, arc: reverseArc(source.arc) } : plain;
  });
  return { ...path, anchors: reversed };
}

/**
 * Oriente les tracés d'un contour selon la convention de la bibliothèque : extérieur dans le
 * sens trigonométrique, trous dans le sens horaire. Les tracés d'aire nulle et ceux déjà bien
 * orientés sont gardés tels quels.
 *
 * @param contour - Contour.
 * @returns Le contour orienté.
 * @throws {@link ShapeError} `INVALID_PATH` si un tracé est ouvert.
 * @example
 * ```ts
 * const ready = normalizeOrientation(imported);
 * ```
 * @since 0.1.0
 */
export function normalizeOrientation(contour: IContour): IContour {
  const orient = (path: IPath, wrong: EOrientation): IPath =>
    pathOrientation(path) === wrong ? reversePath(path) : path;
  return {
    outer: orient(contour.outer, EOrientation.CLOCKWISE),
    holes: contour.holes.map((hole) => orient(hole, EOrientation.COUNTERCLOCKWISE)),
  };
}
