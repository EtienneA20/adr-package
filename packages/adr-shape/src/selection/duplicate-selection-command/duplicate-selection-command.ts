import { valueOf } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import type { IIdOptions } from "../../create";
import { type IShapeDocument, resolvePlacements } from "../../document";
import { idGeneratorOf } from "../../id";
import { multiplyMatrices, translationMatrix } from "../../transform";
import { type IVec2, vec2 } from "../../vector";
import { batchOf } from "../batch-of";
import { freeEquivalent } from "../free-equivalent";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";

/** Décalage par défaut d'une copie (mm) : en bas à droite de l'original, bien visible. */
const DEFAULT_DUPLICATE_OFFSET = vec2(10, -10);

/**
 * Options de `duplicateSelectionCommand`.
 *
 * @example
 * ```ts
 * const options: IDuplicateSelectionOptions = { offset: vec2(0, 0), createId: nextId };
 * ```
 * @since 0.1.0
 */
export interface IDuplicateSelectionOptions extends IIdOptions {
  /** Décalage des copies dans le document (mm, défaut (10, -10)). */
  readonly offset?: IVec2;
}

/**
 * Commande qui duplique les pièces sélectionnées (`ADD_PART`, à la fin du document) : chaque
 * copie reçoit un nouvel identifiant, le nom « … (copie) », est déverrouillée et placée
 * librement là où l'original est dessiné, décalée de `offset` (une pièce ancrée devient
 * libre). Les ancres, segments et poignées sélectionnés sont ignorés, comme les cotes.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @param options - Décalage et générateur d'identifiants.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` sans pièce
 * sélectionnée.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * const command = duplicateSelectionCommand(document, selection); // Ctrl+D
 * if (command) state = execute(state, command);
 * ```
 * @since 0.1.0
 */
export function duplicateSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  options: IDuplicateSelectionOptions = {},
): ShapeCommand | undefined {
  const matrices = resolvePlacements(document);
  const selected = new Set(
    selection.flatMap((item) => (item.kind === ESelectionKind.PART ? [item.partId] : [])),
  );
  const createId = idGeneratorOf(options);
  const offset = options.offset ?? DEFAULT_DUPLICATE_OFFSET;
  const shift = translationMatrix(offset.x, offset.y);
  const copies: ShapeCommand[] = document.parts
    .filter((part) => selected.has(part.id))
    .map((part) => ({
      type: EShapeCommandType.ADD_PART,
      part: {
        ...part,
        id: createId(),
        name: `${part.name} (copie)`,
        locked: false,
        placement: freeEquivalent(multiplyMatrices(shift, valueOf(matrices, part.id))),
      },
    }));
  return batchOf(copies);
}
