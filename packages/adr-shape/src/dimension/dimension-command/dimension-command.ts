import { assertPositive } from "../../assert";
import type { ShapeCommand } from "../../command";
import { EDimensionDrive, type IShapeDocument, resolvePlacements } from "../../document";
import { findDimension } from "../find-dimension";
import { moveDimension } from "../move-dimension";
import { notDrivable } from "../not-drivable";
import { scaleDimension } from "../scale-dimension";

/**
 * Commande qui donne à une cote pilotante la valeur saisie (D-027, sans solveur) :
 * - `SCALE` : `SET_CONTOUR` de la pièce mise à l'échelle proportionnellement autour de `from`
 *   (distance sur une seule pièce), du début de la plage (longueur de plage) ou du coin
 *   inférieur gauche de la boîte (largeur / hauteur) ;
 * - `MOVE` : `SET_PLACEMENT` de la pièce de `to` si elle est libre et distincte de celle de
 *   `from`, sinon `MOVE_ANCHOR` de l'ancre de `to` (position à `t = 0`).
 *
 * @param document - Document.
 * @param dimensionId - Identifiant de la cote.
 * @param value - Valeur visée (mm), finie et strictement positive.
 * @returns La commande, à passer à `applyCommand` ou à l'historique.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur n'est pas strictement positive ;
 * `DIMENSION_NOT_FOUND` si la cote n'existe pas ; `NOT_DRIVABLE` (cote de lecture, rayon,
 * distance entre deux pièces en `SCALE`, pièce ou ancre verrouillée, points confondus, extrémité qui
 * n'est ni une ancre ni sur une pièce libre) ; voir aussi {@link measureDimension}.
 * @example
 * ```ts
 * state = execute(state, dimensionCommand(state.document, "longueur", 210));
 * ```
 * @since 0.1.0
 */
export function dimensionCommand(
  document: IShapeDocument,
  dimensionId: string,
  value: number,
): ShapeCommand {
  assertPositive(value, "value");
  const dimension = findDimension(document, dimensionId);
  if (dimension.drive === EDimensionDrive.NONE) throw notDrivable(dimension, "cote de lecture");
  const matrices = resolvePlacements(document);
  return dimension.drive === EDimensionDrive.SCALE
    ? scaleDimension(document, dimension, value, matrices)
    : moveDimension(document, dimension, value, matrices);
}
