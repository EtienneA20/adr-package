import { EAxis } from "../../edit";
import { createSnapIndex } from "../../snap";
import type { IVec2 } from "../../vector";
import type { IGesture, IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import type { IPointerInput } from "../pointer-input";
import type { IRulerGuide } from "../ruler-guide";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Repère sous un point.
 *
 * @param store - Store de l'éditeur.
 * @param point - Point (mm).
 * @param tolerance - Tolérance d'atteinte (mm).
 * @returns Le repère, ou `undefined`.
 * @internal
 */
export function rulerGuideAt(
  store: IShapeEditorStore,
  point: IVec2,
  tolerance: number,
): IRulerGuide | undefined {
  return store
    .getState()
    .rulerGuides.find(({ axis, position }) => Math.abs(point[axis] - position) <= tolerance);
}

/**
 * Glisser d'un repère : il suit le pointeur, aimanté au document ; relâché sur sa règle, il est
 * retiré. Une interruption rend les repères d'avant.
 *
 * @param context - Contexte du geste.
 * @param guide - Repère (déjà affiché ou non).
 * @param rulerSize - Épaisseur des règles (pixels).
 * @returns Le geste.
 * @internal
 */
export function moveGuideGesture(
  { store }: IGestureContext,
  guide: Omit<IRulerGuide, "position">,
  rulerSize: number,
): IGesture {
  const { editor, rulerGuides } = store.getState();
  const others = rulerGuides.filter(({ id }) => id !== guide.id);
  const index = createSnapIndex(editor.document);
  const isOnRuler = ({ screen }: IPointerInput): boolean =>
    (guide.axis === EAxis.X ? screen.x : screen.y) < rulerSize;
  return {
    move: (input) => {
      const { point, alt: bypass } = input;
      const target = { point, origin: point, bypass, rulerGuides: [] };
      const snapped = snapGesturePoint(store, index, target);
      const moved = { ...guide, position: snapped[guide.axis] };
      store.setRulerGuides(isOnRuler(input) ? others : [...others, moved]);
    },
    up: () => {
      store.setGuides([]);
    },
    cancel: () => {
      store.setGuides([]);
      store.setRulerGuides(rulerGuides);
    },
  };
}

/**
 * Glisser depuis une règle : en tire un nouveau repère, horizontal depuis celle du haut,
 * vertical depuis celle de gauche. Rien depuis le coin où elles se croisent.
 *
 * @param context - Contexte du geste.
 * @param rulerSize - Épaisseur des règles (pixels).
 * @returns Le geste, ou `undefined` dans le coin.
 * @internal
 */
export function newGuideGesture(context: IGestureContext, rulerSize: number): IGesture | undefined {
  const { store, start } = context;
  const onTop = start.screen.y < rulerSize;
  if (onTop && start.screen.x < rulerSize) return undefined;
  const guide = { id: store.createId(), axis: onTop ? EAxis.Y : EAxis.X };
  return moveGuideGesture(context, guide, rulerSize);
}
