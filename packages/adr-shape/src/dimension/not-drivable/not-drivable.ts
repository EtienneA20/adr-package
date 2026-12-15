import type { Dimension } from "../../document";
import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Erreur d'une cote qui ne peut pas recevoir de valeur.
 *
 * @param dimension - Cote.
 * @param reason - Raison, en français.
 * @returns L'erreur `NOT_DRIVABLE`, à lever.
 * @internal
 */
export function notDrivable(dimension: Dimension, reason: string): ShapeError {
  return new ShapeError(
    EShapeErrorCode.NOT_DRIVABLE,
    `La cote « ${dimension.id} » n'est pas pilotable : ${reason}.`,
    { dimensionId: dimension.id },
  );
}
