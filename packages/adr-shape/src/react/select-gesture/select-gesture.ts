import {
  EMPTY_SELECTION,
  ESelectionKind,
  hitTest,
  isSelected,
  moveSelectionCommand,
  type Selection,
  selectInRect,
  toggleSelection,
} from "../../selection";
import { createSnapIndex } from "../../snap";
import { EPSILON } from "../../units";
import { type IVec2, vec2, vec2Add, vec2Distance, vec2Length, vec2Sub } from "../../vector";
import { announceAnchor } from "../anchor-focus";
import { EEditorPreviewKind } from "../editor-preview";
import { DRAG_THRESHOLD, type IGesture, type IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import { handleGesture } from "../handle-gesture";
import { movingAnchors } from "../moving-anchors";
import { safeExecute } from "../safe-execute";

/**
 * Annonce l'ancre déplacée quand la sélection n'en compte qu'une.
 *
 * @param context - Contexte du geste.
 */
function announceMovedAnchor({ store }: IGestureContext): void {
  const [only, ...others] = store.getState().selection;
  if (others.length === 0 && only?.kind === ESelectionKind.ANCHOR) announceAnchor(store, only);
}

/**
 * Glisser de la sélection : le point saisi suit le pointeur, aimanté sur les cibles qui ne
 * bougent pas ; chaque mouvement exécute le pas qui reste (`moveSelectionCommand`) dans le
 * groupe du geste. Un appui sans glisser appelle `onClick`.
 *
 * @param context - Contexte du geste.
 * @param grab - Point saisi (ancre, extrémité ou point sous le pointeur).
 * @param onClick - Appelé au relâchement d'un appui qui n'a pas glissé.
 * @returns Le geste.
 */
function moveGesture(context: IGestureContext, grab: IVec2, onClick?: () => void): IGesture {
  const { store, start, group } = context;
  const { editor, selection } = store.getState();
  const index = createSnapIndex(editor.document, {
    exclude: movingAnchors(editor.document, selection),
  });
  let dragging = false;
  let changed = false;
  let applied = vec2(0, 0);
  return {
    move: (input) => {
      if (!dragging && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      dragging = true;
      const target = vec2Add(grab, vec2Sub(input.point, start.point));
      const wanted = vec2Sub(
        snapGesturePoint(store, index, { point: target, origin: grab, bypass: input.alt }),
        grab,
      );
      const step = vec2Sub(wanted, applied);
      if (vec2Length(step) < EPSILON) return;
      const state = store.getState();
      const command = moveSelectionCommand(state.editor.document, state.selection, step);
      if (!command) return;
      if (safeExecute(store, command, { group, label: store.locale.actions.move })) {
        applied = wanted;
        changed = true;
      }
    },
    up: () => {
      store.setGuides([]);
      if (dragging) announceMovedAnchor(context);
      else onClick?.();
    },
    cancel: () => {
      store.setGuides([]);
      if (changed) store.undo();
    },
  };
}

/**
 * Ajoute à une sélection les éléments qu'elle n'a pas encore.
 *
 * @param selection - Sélection.
 * @param added - Éléments à ajouter.
 * @returns La sélection réunie.
 */
function union(selection: Selection, added: Selection): Selection {
  return [...selection, ...added.filter((item) => !isSelected(selection, item))];
}

/**
 * Rectangle de sélection depuis le fond : les pièces entièrement dedans, ou les ancres avec
 * Ctrl / Cmd ; Maj ajoute à la sélection au lieu de la remplacer.
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 */
function marqueeGesture({ store, start }: IGestureContext): IGesture {
  let dragging = false;
  return {
    move: (input) => {
      if (!dragging && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      dragging = true;
      store.setPreview({ kind: EEditorPreviewKind.MARQUEE, from: start.point, to: input.point });
    },
    up: (input) => {
      store.setPreview(undefined);
      if (!dragging) return;
      const rect = {
        minX: Math.min(start.point.x, input.point.x),
        minY: Math.min(start.point.y, input.point.y),
        maxX: Math.max(start.point.x, input.point.x),
        maxY: Math.max(start.point.y, input.point.y),
      };
      const kind = input.mod ? ESelectionKind.ANCHOR : ESelectionKind.PART;
      const { editor, selection } = store.getState();
      const items = selectInRect(editor.document, rect, kind);
      store.setSelection(start.shift ? union(selection, items) : items);
    },
    cancel: () => {
      store.setPreview(undefined);
    },
  };
}

/**
 * Geste de l'outil Sélection. Sur une poignée : la tire. Sur un élément : le sélectionne (Maj
 * l'ajoute ou le retire) puis déplace la sélection ; un clic sans glisser sur un élément déjà
 * sélectionné le sélectionne seul. Sur le fond : vide la sélection (sauf avec Maj) et trace un
 * rectangle de sélection.
 *
 * @param context - Contexte du geste.
 * @returns Le geste, ou `undefined` si l'appui retire l'élément de la sélection.
 * @internal
 */
export function selectGesture(context: IGestureContext): IGesture | undefined {
  const { store, start, tolerance } = context;
  const { editor, selection } = store.getState();
  const hit = hitTest(editor.document, start.point, { tolerance, selection });
  if (!hit) {
    if (!start.shift && selection.length > 0) store.setSelection(EMPTY_SELECTION);
    return marqueeGesture(context);
  }
  const { item } = hit;
  if (item.kind === ESelectionKind.HANDLE) {
    return handleGesture(context, { ...item, grab: hit.point, label: store.locale.actions.move });
  }
  if (start.shift) {
    const next = toggleSelection(selection, item);
    store.setSelection(next);
    return isSelected(next, item) ? moveGesture(context, hit.point) : undefined;
  }
  if (!isSelected(selection, item)) {
    store.setSelection([item]);
    return moveGesture(context, hit.point);
  }
  return moveGesture(context, hit.point, () => {
    store.setSelection([item]);
  });
}
