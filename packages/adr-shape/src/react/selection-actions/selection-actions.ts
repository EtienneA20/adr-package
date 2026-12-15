import { EShapeCommandType } from "../../command";
import {
  deleteSelectionCommand,
  duplicateSelectionCommand,
  ESelectionKind,
  moveSelectionCommand,
  selectionKey,
} from "../../selection";
import type { IVec2 } from "../../vector";
import { announceAnchor } from "../anchor-focus";
import { safeExecute } from "../safe-execute";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Sélectionne toutes les pièces non verrouillées.
 *
 * @param store - Store de l'éditeur.
 * @internal
 */
export function selectAllParts(store: IShapeEditorStore): void {
  const parts = store.getState().editor.document.parts.filter((part) => !part.locked);
  store.setSelection(parts.map((part) => ({ kind: ESelectionKind.PART, partId: part.id })));
}

/**
 * Supprime la sélection (`deleteSelectionCommand`) ; un refus est annoncé.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si le document a changé.
 * @internal
 */
export function deleteSelection(store: IShapeEditorStore): boolean {
  const { editor, selection } = store.getState();
  const command = deleteSelectionCommand(editor.document, selection);
  return safeExecute(store, command, { label: store.locale.actions.delete });
}

/**
 * Duplique les pièces sélectionnées puis sélectionne les copies.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si des copies ont été créées.
 * @internal
 */
export function duplicateSelection(store: IShapeEditorStore): boolean {
  const { editor, selection } = store.getState();
  const command = duplicateSelectionCommand(editor.document, selection, {
    createId: store.createId,
  });
  if (!safeExecute(store, command, { label: store.locale.actions.duplicate })) return false;
  const commands = command?.type === EShapeCommandType.BATCH ? command.commands : [command];
  store.setSelection(
    commands.flatMap((copy) =>
      copy?.type === EShapeCommandType.ADD_PART
        ? [{ kind: ESelectionKind.PART, partId: copy.part.id }]
        : [],
    ),
  );
  return true;
}

/**
 * Déplace la sélection de `delta` (flèches du clavier). Les appuis successifs sur la même
 * sélection forment une seule entrée d'historique ; une ancre seule est annoncée avec sa
 * nouvelle position.
 *
 * @param store - Store de l'éditeur.
 * @param delta - Déplacement dans le document (mm).
 * @returns Vrai si quelque chose a bougé.
 * @internal
 */
export function nudgeSelection(store: IShapeEditorStore, delta: IVec2): boolean {
  const { editor, selection } = store.getState();
  const command = moveSelectionCommand(editor.document, selection, delta);
  const group = `nudge:${selection.map(selectionKey).join("|")}`;
  if (!safeExecute(store, command, { group, label: store.locale.actions.move })) return false;
  const [only] = selection;
  if (selection.length === 1 && only?.kind === ESelectionKind.ANCHOR) announceAnchor(store, only);
  return true;
}
