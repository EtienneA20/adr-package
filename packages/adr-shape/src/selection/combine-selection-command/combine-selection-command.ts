import { itemAt } from "../../assert";
import { combineContours, type EBooleanOperation } from "../../boolean";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IIdOptions } from "../../create";
import { dimensionPartIds, type IShapeDocument } from "../../document";
import { transformContour } from "../../edit";
import { EShapeErrorCode, ShapeError } from "../../errors";
import { idGeneratorOf } from "../../id";
import type { IContour } from "../../path";
import { invertMatrix, multiplyMatrices } from "../../transform";
import { batchOf } from "../batch-of";
import { dimensionCommands, withCombined } from "../combined-part";
import { editableParts, type IEditablePart } from "../editable-parts";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";

/**
 * Contour obtenu en combinant une pièce avec les suivantes, dans son repère.
 *
 * @param base - Pièce de base.
 * @param others - Autres pièces.
 * @param operation - Opération.
 * @param options - Générateur d'identifiants.
 * @returns Les contours.
 */
function combineParts(
  base: IEditablePart,
  others: readonly IEditablePart[],
  operation: EBooleanOperation,
  options: IIdOptions,
): readonly IContour[] {
  const toBase = invertMatrix(base.matrix);
  return others.reduce<readonly IContour[]>(
    (result, { part, matrix }) =>
      combineContours(
        result,
        transformContour(part.contour, multiplyMatrices(toBase, matrix)),
        operation,
        options,
      ),
    [base.part.contour],
  );
}

/**
 * Commande qui réunit, soustrait ou croise les pièces sélectionnées. La pièce du dessous (la
 * première dans l'ordre de dessin) reçoit le résultat et garde son nom, son placement, son volume
 * et son apparence ; les autres disparaissent. Une soustraction retire de la pièce du dessous
 * celles qui la recouvrent. Si le résultat est en plusieurs morceaux, chacun devient une pièce.
 *
 * Les points nommés, les plages de bord et les cotes de la pièce du dessous suivent le bord tant
 * qu'il existe, et disparaissent avec lui.
 *
 * @param document - Document.
 * @param selection - Sélection d'au moins deux pièces non verrouillées.
 * @param operation - Opération.
 * @param options - Générateur d'identifiants (ancres et pièces créées).
 * @returns La commande (`BATCH`), ou `undefined` avec moins de deux pièces.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` s'il ne reste pas de matière ; voir aussi
 * `combineContours` et `resolvePlacements`. Son application lève `INVALID_PLACEMENT` si une pièce
 * retirée sert d'ancrage à une autre.
 * @example
 * ```ts
 * const command = combineSelectionCommand(document, selection, EBooleanOperation.UNION);
 * if (command) state = execute(state, command);
 * ```
 * @since 0.2.0
 */
export function combineSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  operation: EBooleanOperation,
  options: IIdOptions = {},
): ShapeCommand | undefined {
  const selected = new Set(
    selection.flatMap((item) => (item.kind === ESelectionKind.PART ? [item.partId] : [])),
  );
  // `editableParts` va de la pièce du dessus à celle du dessous.
  const parts = editableParts(document)
    .reverse()
    .filter(({ part }) => selected.has(part.id));
  if (parts.length < 2) return undefined;
  const createId = idGeneratorOf(options);
  const base = itemAt(parts, 0);
  const others = parts.slice(1);
  const [main, ...pieces] = combineParts(base, others, operation, { createId });
  if (!main) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      "Cette opération ne laisse aucune matière : les pièces sont gardées.",
    );
  }
  const { part } = base;
  const combined = withCombined(part, main);
  const removed = new Set(others.map((other) => other.part.id));
  // `REMOVE_PART` retire déjà les cotes qui visent une pièce absorbée.
  const dimensions = document.dimensions.filter((dimension) => {
    const ids = dimensionPartIds(dimension);
    return ids.includes(part.id) && !ids.some((id) => removed.has(id));
  });
  return batchOf([
    ...[...removed].map((partId): ShapeCommand => ({
      type: EShapeCommandType.REMOVE_PART,
      partId,
    })),
    { type: EShapeCommandType.RESTORE_PART, part: combined },
    ...dimensionCommands(dimensions, part, combined),
    ...pieces.map((contour, index): ShapeCommand => ({
      type: EShapeCommandType.ADD_PART,
      part: {
        ...withCombined(part, contour),
        id: createId(),
        name: `${part.name} (${String(index + 2)})`,
      },
    })),
  ]);
}
