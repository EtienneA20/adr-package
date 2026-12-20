import { EShapeCommandType } from "../../command";
import { EHandleSide } from "../../edit";
import { EAnchorKind } from "../../path";
import { ESelectionKind, hitTest, type IHit } from "../../selection";
import { announceAnchor } from "../anchor-focus";
import type { IGesture, IGestureContext } from "../gesture";
import { anchorFrame, handleGesture } from "../handle-gesture";
import { safeExecute } from "../safe-execute";

/**
 * Élément visé d'un type donné sous le point d'appui.
 *
 * @param context - Contexte du geste.
 * @param kind - Type visé.
 * @returns L'atteinte, ou `undefined`.
 */
function hitOf(
  { store, start, tolerance }: IGestureContext,
  kind: typeof ESelectionKind.ANCHOR | typeof ESelectionKind.SEGMENT,
): IHit | undefined {
  return hitTest(store.getState().editor.document, start.point, { tolerance, kinds: [kind] });
}

/**
 * Outil Ajouter une ancre : un clic sur un segment y insère une ancre (forme inchangée), qui
 * est sélectionnée et annoncée.
 *
 * @param context - Contexte du geste.
 * @returns `undefined` : l'action est immédiate.
 * @internal
 */
export function addAnchorGesture(context: IGestureContext): undefined {
  const { store } = context;
  const hit = hitOf(context, ESelectionKind.SEGMENT);
  if (!hit?.location) return undefined;
  const ref = { partId: hit.item.partId, anchorId: store.createId() };
  const command = { type: EShapeCommandType.INSERT_ANCHOR, location: hit.location, ...ref };
  if (safeExecute(store, command, { label: store.locale.actions.addAnchor })) {
    store.setSelection([{ kind: ESelectionKind.ANCHOR, ...ref }]);
    announceAnchor(store, ref);
  }
  return undefined;
}

/**
 * Outil Supprimer une ancre : un clic sur une ancre la retire (un refus, sous trois ancres ou
 * sur une ancre verrouillée, est annoncé).
 *
 * @param context - Contexte du geste.
 * @returns `undefined` : l'action est immédiate.
 * @internal
 */
export function deleteAnchorGesture(context: IGestureContext): undefined {
  const { store } = context;
  const hit = hitOf(context, ESelectionKind.ANCHOR);
  if (hit?.item.kind !== ESelectionKind.ANCHOR) return undefined;
  const { partId, anchorId } = hit.item;
  if (anchorFrame(store.getState().editor.document, hit.item).anchor.locked) {
    store.announce(store.locale.announce.anchorLocked);
    return undefined;
  }
  const command = { type: EShapeCommandType.REMOVE_ANCHOR, partId, anchorId };
  safeExecute(store, command, { label: store.locale.actions.deleteAnchor });
  return undefined;
}

/**
 * Outil Convertir une ancre : un clic bascule l'ancre entre coin (`CORNER`) et lisse
 * (`SMOOTH`) ; un glisser depuis l'ancre la rend symétrique et tire ses poignées, en une
 * seule entrée d'historique.
 *
 * @param context - Contexte du geste.
 * @returns Le geste, ou `undefined` sans ancre sous le pointeur ou si elle est verrouillée.
 * @internal
 */
export function convertAnchorGesture(context: IGestureContext): IGesture | undefined {
  const { store } = context;
  const hit = hitOf(context, ESelectionKind.ANCHOR);
  if (hit?.item.kind !== ESelectionKind.ANCHOR) return undefined;
  const { partId, anchorId } = hit.item;
  const label = store.locale.actions.convertAnchor;
  const { anchor } = anchorFrame(store.getState().editor.document, hit.item);
  const smooth = anchor.kind === EAnchorKind.SMOOTH || anchor.kind === EAnchorKind.SYMMETRIC;
  const toggle = smooth ? EAnchorKind.CORNER : EAnchorKind.SMOOTH;
  const setKind = { type: EShapeCommandType.SET_ANCHOR_KIND, partId, anchorId } as const;
  return handleGesture(context, {
    partId,
    anchorId,
    side: EHandleSide.OUT,
    grab: hit.point,
    label,
    prepare: { ...setKind, kind: EAnchorKind.SYMMETRIC },
    onClick: () => {
      safeExecute(store, { ...setKind, kind: toggle }, { label });
    },
  });
}
