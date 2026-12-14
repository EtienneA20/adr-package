import { EShapeCommandType, type ISetHandleCommand, type ShapeCommand } from "../../command";
import { anchorRefKey, type IShapeDocument } from "../../document";
import { vec2 } from "../../vector";
import { anchorLookup } from "../anchor-lookup";
import { batchOf } from "../batch-of";
import { editableParts } from "../editable-parts";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";

/**
 * Commande qui supprime la sélection : les poignées sélectionnées sont rentrées (ramenées sur
 * leur ancre, `SET_HANDLE`), puis les ancres sont retirées (`REMOVE_ANCHOR`), puis les pièces
 * (`REMOVE_PART`, qui retire aussi leurs cotes). Les segments ne se suppriment pas (un contour
 * reste fermé) ; les pièces et ancres verrouillées et les éléments disparus sont ignorés.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien n'est à
 * supprimer. Son application lève `INVALID_PATH` si un tracé garderait trop peu d'ancres.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * const command = deleteSelectionCommand(document, selection); // touche Suppr
 * if (command) state = execute(state, command);
 * ```
 * @since 0.1.0
 */
export function deleteSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
): ShapeCommand | undefined {
  const parts = new Map(editableParts(document).map(({ part }) => [part.id, part]));
  const removed = new Set(
    selection.flatMap((item) =>
      item.kind === ESelectionKind.PART && parts.has(item.partId) ? [item.partId] : [],
    ),
  );
  const anchors = new Map<string, ShapeCommand>();
  const handles = new Map<string, ISetHandleCommand>();
  for (const item of selection) {
    const part = parts.get(item.partId);
    if (item.kind === ESelectionKind.PART || !part || removed.has(part.id)) continue;
    const lookup = anchorLookup(part, item.anchorId);
    if (!lookup || lookup.anchor.locked) continue;
    const ref = { partId: part.id, anchorId: item.anchorId };
    if (item.kind === ESelectionKind.ANCHOR) {
      anchors.set(anchorRefKey(ref), { type: EShapeCommandType.REMOVE_ANCHOR, ...ref });
    } else if (item.kind === ESelectionKind.HANDLE) {
      handles.set(JSON.stringify([part.id, item.anchorId, item.side]), {
        type: EShapeCommandType.SET_HANDLE,
        ...ref,
        side: item.side,
        handle: vec2(0, 0),
      });
    }
  }
  const retracted = [...handles.values()].filter(
    (command) => !anchors.has(anchorRefKey({ partId: command.partId, anchorId: command.anchorId })),
  );
  const removals: ShapeCommand[] = [...removed].map((partId) => ({
    type: EShapeCommandType.REMOVE_PART,
    partId,
  }));
  return batchOf([...retracted, ...anchors.values(), ...removals]);
}
