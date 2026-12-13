import { itemAt } from "../../assert";
import { createAnchor, type IIdOptions } from "../../create";
import { EShapeErrorCode, ShapeError } from "../../errors";
import type { IAnchor, IPath } from "../../path";
import { mirrorMatrix, type ILine } from "../../transform";
import { DEFAULT_PRECISION } from "../../units";
import { vec2Cross, vec2Normalize, vec2Sub, type IVec2 } from "../../vector";
import { reversePath } from "../reverse-path";
import { transformPath } from "../transform-path";
import { withoutArc } from "../update-anchor";

/**
 * Distance d'un point à une droite.
 *
 * @param point - Point.
 * @param axis - Droite (direction non nulle).
 * @returns La distance (mm).
 */
function distanceToLine(point: IVec2, axis: ILine): number {
  return Math.abs(vec2Cross(vec2Normalize(axis.direction), vec2Sub(point, axis.point)));
}

/**
 * Complète un demi-tracé ouvert par son symétrique par rapport à un axe, pour dessiner une
 * pièce symétrique en n'éditant qu'une moitié. Les extrémités du demi-tracé doivent être sur
 * l'axe (à `DEFAULT_PRECISION` près) : elles deviennent les deux ancres de jonction, dont la
 * poignée manquante est le symétrique de l'autre. Les ancres intérieures symétriques
 * reçoivent de nouveaux identifiants ; les origines d'arc sont reportées sur la moitié
 * symétrique.
 *
 * @param halfPath - Demi-tracé ouvert, d'au moins 2 ancres.
 * @param axis - Axe de symétrie.
 * @param options - Générateur des identifiants des ancres symétriques.
 * @returns Le tracé fermé complet.
 * @throws {@link ShapeError} `INVALID_PATH` si le demi-tracé est fermé, a moins de 2 ancres,
 * ou si une extrémité n'est pas sur l'axe ; `INVALID_ARGUMENT` si la direction de l'axe est
 * nulle.
 * @example
 * ```ts
 * const full = mirrorComplete(half, { point: vec2(0, 0), direction: vec2(1, 0) });
 * ```
 * @since 0.1.0
 */
export function mirrorComplete(halfPath: IPath, axis: ILine, options: IIdOptions = {}): IPath {
  const matrix = mirrorMatrix(axis);
  const { anchors } = halfPath;
  const invalid = () =>
    new ShapeError(
      EShapeErrorCode.INVALID_PATH,
      "Le demi-tracé doit être ouvert, avoir au moins deux ancres et commencer et finir sur l'axe.",
    );
  if (halfPath.closed || anchors.length < 2) throw invalid();
  const head = itemAt(anchors, 0);
  const tail = itemAt(anchors, -1);
  const offAxis = (anchor: IAnchor): boolean =>
    distanceToLine(anchor.position, axis) > DEFAULT_PRECISION;
  if (offAxis(head) || offAxis(tail)) throw invalid();
  const mirrored = reversePath(transformPath(halfPath, matrix)).anchors;
  const mirrorHead = itemAt(mirrored, 0);
  const middle = mirrored.slice(1, -1).map((anchor) =>
    createAnchor(anchor.position, {
      createId: options.createId,
      handleIn: anchor.handleIn,
      handleOut: anchor.handleOut,
      kind: anchor.kind,
      ...(anchor.arc && { arc: anchor.arc }),
    }),
  );
  const closingTail = { ...withoutArc(tail), handleOut: mirrorHead.handleOut };
  return {
    anchors: [
      { ...head, handleIn: itemAt(mirrored, -1).handleIn },
      ...anchors.slice(1, -1),
      mirrorHead.arc ? { ...closingTail, arc: mirrorHead.arc } : closingTail,
      ...middle,
    ],
    closed: true,
  };
}
