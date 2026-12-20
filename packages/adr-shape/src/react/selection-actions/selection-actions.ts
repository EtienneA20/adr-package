import { EShapeCommandType, type ShapeCommand } from "../../command";
import {
  copySelection,
  deleteSelectionCommand,
  duplicateSelectionCommand,
  ESelectionKind,
  moveSelectionCommand,
  pasteCommand,
  selectionKey,
} from "../../selection";
import type { IVec2 } from "../../vector";
import { announceAnchor } from "../anchor-focus";
import { formatLength } from "../format-length";
import { fillTemplate } from "../locale-message";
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
  const { actions, announce } = store.locale;
  if (!safeExecute(store, command, { label: actions.delete })) return false;
  store.announce(announce.deleted);
  return true;
}

/**
 * Sélectionne les pièces qu'une commande vient d'ajouter, et annonce leur nombre.
 *
 * @param store - Store de l'éditeur.
 * @param command - Commande appliquée.
 */
function selectAdded(store: IShapeEditorStore, command: ShapeCommand | undefined): void {
  const commands = command?.type === EShapeCommandType.BATCH ? command.commands : [command];
  const added = commands.flatMap((copy) =>
    copy?.type === EShapeCommandType.ADD_PART
      ? [{ kind: ESelectionKind.PART, partId: copy.part.id }]
      : [],
  );
  store.setSelection(added);
  store.announce(fillTemplate(store.locale.announce.added, { count: added.length }));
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
  selectAdded(store, command);
  return true;
}

/**
 * Copie les pièces sélectionnées dans le presse-papiers de l'éditeur.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si des pièces ont été copiées ; faux sinon (la copie de texte de la page garde
 * alors son effet).
 * @internal
 */
export function copyParts(store: IShapeEditorStore): boolean {
  const { editor, selection } = store.getState();
  const clipboard = copySelection(editor.document, selection);
  if (!clipboard) return false;
  store.setClipboard(clipboard);
  const count = clipboard.parts.length;
  store.announce(fillTemplate(store.locale.announce.copied, { count }));
  return true;
}

/**
 * Copie les pièces sélectionnées puis les supprime.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si des pièces ont été copiées.
 * @internal
 */
export function cutParts(store: IShapeEditorStore): boolean {
  if (!copyParts(store)) return false;
  const { editor, selection } = store.getState();
  const parts = selection.filter(({ kind }) => kind === ESelectionKind.PART);
  const command = deleteSelectionCommand(editor.document, parts);
  const { actions, announce } = store.locale;
  if (safeExecute(store, command, { label: actions.cut })) store.announce(announce.deleted);
  return true;
}

/**
 * Colle les pièces copiées, les sélectionne et les remet dans le presse-papiers : coller encore
 * décale d'un pas de plus au lieu d'empiler les copies.
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si des pièces ont été collées.
 * @internal
 */
export function pasteParts(store: IShapeEditorStore): boolean {
  const { editor, clipboard } = store.getState();
  if (!clipboard) return false;
  const command = pasteCommand(editor.document, clipboard, { createId: store.createId });
  if (!safeExecute(store, command, { label: store.locale.actions.paste })) return false;
  selectAdded(store, command);
  const { editor: next, selection } = store.getState();
  store.setClipboard(copySelection(next.document, selection));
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
  if (selection.length === 1 && only?.kind === ESelectionKind.ANCHOR) {
    announceAnchor(store, only);
    return true;
  }
  const { decimalSeparator, announce } = store.locale;
  const { displayUnit } = editor.document;
  const format = (value: number): string => formatLength(value, displayUnit, decimalSeparator);
  store.announce(fillTemplate(announce.moved, { x: format(delta.x), y: format(delta.y) }));
  return true;
}
