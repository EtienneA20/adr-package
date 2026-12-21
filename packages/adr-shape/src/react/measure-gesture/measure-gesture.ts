import { createSnapIndex } from "../../snap";
import { type IVec2, vec2Distance, vec2Sub } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import { formatLength } from "../format-length";
import { DRAG_THRESHOLD, type IGesture, type IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import { fillTemplate } from "../locale-message";
import type { IShapeEditorStore } from "../shape-editor-store";

/**
 * Texte d'une mesure : distance, angle avec l'horizontale et écarts.
 *
 * @param store - Store de l'éditeur.
 * @param from - Premier point.
 * @param to - Second point.
 * @returns Le texte.
 */
function measureText(store: IShapeEditorStore, from: IVec2, to: IVec2): string {
  const { decimalSeparator, announce } = store.locale;
  const { displayUnit } = store.getState().editor.document;
  const format = (value: number): string => formatLength(value, displayUnit, decimalSeparator);
  const { x, y } = vec2Sub(to, from);
  const degrees = Number(((Math.atan2(y, x) * 180) / Math.PI).toFixed(1));
  return fillTemplate(announce.measure, {
    length: format(vec2Distance(from, to)),
    angle: String(degrees).replace(".", decimalSeparator),
    dx: format(Math.abs(x)),
    dy: format(Math.abs(y)),
  });
}

/**
 * Outil Mesure : glisser entre deux points (aimantés) affiche leur distance, l'angle et les
 * écarts, sans rien ajouter au document. La mesure reste affichée jusqu'au geste suivant, Échap
 * ou un changement d'outil ; un simple clic l'efface.
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 * @internal
 */
export function measureGesture({ store, start }: IGestureContext): IGesture {
  const index = createSnapIndex(store.getState().editor.document);
  const snap = (point: IVec2, origin: IVec2, bypass: boolean): IVec2 =>
    snapGesturePoint(store, index, { point, origin, bypass });
  const from = snap(start.point, start.point, start.alt);
  store.setPreview(undefined);
  let text: string | undefined;
  return {
    move: (input) => {
      if (text === undefined && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      const to = snap(input.point, from, input.alt);
      text = measureText(store, from, to);
      store.setPreview({ kind: EEditorPreviewKind.MEASURE, from, to, text });
    },
    up: () => {
      store.setGuides([]);
      if (text !== undefined) store.announce(text);
    },
    cancel: () => {
      store.setGuides([]);
      store.setPreview(undefined);
    },
  };
}
