import { assertFinite } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import { anchorRefKey, EPlacementKind, type IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { applyToVector, invertMatrix } from "../../transform";
import { type IVec2, vec2Add } from "../../vector";
import { anchorLookup, nextAnchor } from "../anchor-lookup";
import { batchOf } from "../batch-of";
import { editableParts, type IEditablePart } from "../editable-parts";
import { ESelectionKind } from "../selection-kind";
import type { Selection, SelectionItem } from "../selection-model";

/**
 * Commandes qui déplacent les ancres et poignées d'un élément sélectionné (hors pièce).
 *
 * @param item - Élément (ancre, segment ou poignée).
 * @param editable - Sa pièce et sa matrice.
 * @param delta - Déplacement dans le document (mm).
 * @returns Les commandes, avec la clé de chaque ancre déplacée.
 */
function pointMoves(
  item: Exclude<SelectionItem, { kind: typeof ESelectionKind.PART }>,
  { part, matrix }: IEditablePart,
  delta: IVec2,
): { readonly key: string; readonly command: ShapeCommand }[] {
  const lookup = anchorLookup(part, item.anchorId);
  if (!lookup) return [];
  const local = applyToVector(invertMatrix(matrix), delta);
  if (item.kind === ESelectionKind.HANDLE) {
    const { anchor } = lookup;
    if (anchor.locked) return [];
    const handle = item.side === EHandleSide.IN ? anchor.handleIn : anchor.handleOut;
    const command: ShapeCommand = {
      type: EShapeCommandType.SET_HANDLE,
      partId: part.id,
      anchorId: anchor.id,
      side: item.side,
      handle: vec2Add(handle, local),
    };
    return [{ key: JSON.stringify([part.id, anchor.id, item.side]), command }];
  }
  const anchors =
    item.kind === ESelectionKind.SEGMENT ? [lookup.anchor, nextAnchor(lookup)] : [lookup.anchor];
  return anchors
    .filter((anchor) => !anchor.locked)
    .map((anchor) => ({
      key: anchorRefKey({ partId: part.id, anchorId: anchor.id }),
      command: {
        type: EShapeCommandType.MOVE_ANCHOR,
        partId: part.id,
        anchorId: anchor.id,
        position: vec2Add(anchor.position, local),
      },
    }));
}

/**
 * Commande qui déplace la sélection de `delta` : pièces libres (`SET_PLACEMENT`), ancres et
 * extrémités des segments (`MOVE_ANCHOR`), poignées (`SET_HANDLE`). Une pièce ancrée ne se
 * déplace pas seule ; une pièce sélectionnée entière ne voit pas ses ancres déplacées en plus ;
 * une poignée suit déjà son ancre déplacée ; les pièces verrouillées, les ancres verrouillées
 * (et leurs poignées) et les éléments disparus sont ignorés.
 *
 * @param document - Document.
 * @param selection - Sélection.
 * @param delta - Déplacement dans le document (mm).
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si le déplacement n'est pas fini ; voir aussi
 * `resolvePlacements`.
 * @example
 * ```ts
 * const command = moveSelectionCommand(document, selection, vec2(0, 1)); // flèche haut
 * if (command) state = execute(state, command);
 * ```
 * @since 0.1.0
 */
export function moveSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  delta: IVec2,
): ShapeCommand | undefined {
  assertFinite(delta.x, "delta.x");
  assertFinite(delta.y, "delta.y");
  const parts = new Map(editableParts(document).map((editable) => [editable.part.id, editable]));
  const wholeParts = new Set(
    selection.flatMap((item) => (item.kind === ESelectionKind.PART ? [item.partId] : [])),
  );
  const placements: ShapeCommand[] = [...wholeParts].flatMap((partId) => {
    const placement = parts.get(partId)?.part.placement;
    if (placement?.kind !== EPlacementKind.FREE) return [];
    const position = vec2Add(placement.position, delta);
    return [
      { type: EShapeCommandType.SET_PLACEMENT, partId, placement: { ...placement, position } },
    ];
  });
  const points = new Map<string, ShapeCommand>();
  const anchors = new Set<string>();
  for (const item of selection) {
    const editable = parts.get(item.partId);
    if (item.kind === ESelectionKind.PART || !editable || wholeParts.has(item.partId)) continue;
    for (const { key, command } of pointMoves(item, editable, delta)) {
      points.set(key, command);
      if (command.type === EShapeCommandType.MOVE_ANCHOR) anchors.add(key);
    }
  }
  const moves = [...points.values()].filter(
    (command) =>
      command.type !== EShapeCommandType.SET_HANDLE ||
      !anchors.has(anchorRefKey({ partId: command.partId, anchorId: command.anchorId })),
  );
  return batchOf([...placements, ...moves]);
}
