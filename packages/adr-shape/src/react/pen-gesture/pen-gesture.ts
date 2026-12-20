import { itemAt } from "../../assert";
import { createAnchor } from "../../create";
import { pathBounds } from "../../measure";
import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { createSnapIndex } from "../../snap";
import { type IVec2, vec2Distance, vec2Scale, vec2Sub } from "../../vector";
import { addShape } from "../add-shape";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { formatLength } from "../format-length";
import { DRAG_THRESHOLD, type IGesture, type IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import type { IPointerInput } from "../pointer-input";
import type { IShapeEditorStore } from "../shape-editor-store";

/** Nombre d'ancres à partir duquel un tracé se ferme. */
const MIN_ANCHORS = 3;

/**
 * Ancres déjà posées à la plume.
 *
 * @param store - Store de l'éditeur.
 * @returns Les ancres, dans le repère du document.
 */
function penAnchors(store: IShapeEditorStore): readonly IAnchor[] {
  const { preview } = store.getState();
  return preview?.kind === EEditorPreviewKind.PEN ? (preview.path?.anchors ?? []) : [];
}

/**
 * Affiche le tracé en cours, jusqu'au pointeur.
 *
 * @param store - Store de l'éditeur.
 * @param anchors - Ancres posées (aucune : le tracé est abandonné).
 * @param to - Pointeur (mm).
 */
function showPen(store: IShapeEditorStore, anchors: readonly IAnchor[], to?: IVec2): void {
  const last = anchors.at(-1)?.position;
  if (!last) {
    store.setPreview(undefined);
    return;
  }
  const { displayUnit } = store.getState().editor.document;
  const length = to ? vec2Distance(last, to) : 0;
  const path: IPath = { anchors, closed: false };
  store.setPreview({
    kind: EEditorPreviewKind.PEN,
    from: last,
    to: to ?? last,
    path,
    ...(length > 0 && {
      text: formatLength(length, displayUnit, store.locale.decimalSeparator),
    }),
  });
}

/**
 * Point visé à la plume, aimanté sur le document et dans les directions permises depuis la
 * dernière ancre.
 *
 * @param store - Store de l'éditeur.
 * @param input - Pointeur.
 * @returns Le point (mm).
 */
function penPoint(store: IShapeEditorStore, { point, alt }: IPointerInput): IVec2 {
  const index = createSnapIndex(store.getState().editor.document);
  const origin = penAnchors(store).at(-1)?.position ?? point;
  return snapGesturePoint(store, index, { point, origin, bypass: alt });
}

/**
 * Vrai si un tracé à la plume est en cours.
 *
 * @param store - Store de l'éditeur.
 * @returns `true` dès la première ancre posée.
 * @internal
 */
export function isPenPending(store: IShapeEditorStore): boolean {
  return penAnchors(store).length > 0;
}

/**
 * Retire la dernière ancre posée à la plume (Retour arrière, annuler).
 *
 * @param store - Store de l'éditeur.
 * @returns Vrai si un tracé était en cours.
 * @internal
 */
export function removePenAnchor(store: IShapeEditorStore): boolean {
  if (!isPenPending(store)) return false;
  showPen(store, penAnchors(store).slice(0, -1));
  return true;
}

/**
 * Ferme le tracé à la plume et l'ajoute au document ; en dessous de trois ancres, il reste
 * ouvert et l'éditeur annonce pourquoi.
 *
 * @param store - Store de l'éditeur.
 * @internal
 */
export function finishPen(store: IShapeEditorStore): void {
  const anchors = penAnchors(store);
  if (anchors.length < MIN_ANCHORS) {
    store.announce(store.locale.announce.penTooShort);
    return;
  }
  const path: IPath = { anchors, closed: true };
  const { minX, maxX, minY, maxY } = pathBounds(path);
  const { displayUnit } = store.getState().editor.document;
  const size = [maxX - minX, maxY - minY]
    .map((value) => formatLength(value, displayUnit, store.locale.decimalSeparator))
    .join(" × ");
  store.setGuides([]);
  store.setPreview(undefined);
  addShape(store, path, store.locale.shapes[EEditorTool.PEN], size);
}

/**
 * Outil Plume : chaque clic pose une ancre (un coin) ; glisser après l'appui tire ses deux
 * poignées. Un clic sur la première ancre, ou Entrée, ferme le tracé et ajoute la pièce ;
 * Retour arrière retire la dernière ancre, Échap abandonne.
 *
 * @param context - Contexte du geste.
 * @returns Le geste, ou `undefined` si le clic ferme le tracé.
 * @internal
 */
export function penGesture({ store, start, tolerance }: IGestureContext): IGesture | undefined {
  const anchors = penAnchors(store);
  const [first] = anchors;
  const closes = first && vec2Distance(first.position, start.point) <= tolerance;
  if (closes && anchors.length >= MIN_ANCHORS) {
    finishPen(store);
    return undefined;
  }
  const position = penPoint(store, start);
  const anchor = createAnchor(position, { createId: store.createId });
  const placed = [...anchors, anchor];
  showPen(store, placed);
  let dragging = false;
  return {
    move: (input) => {
      if (!dragging && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      dragging = true;
      const handleOut = vec2Sub(input.point, position);
      const pulled: IAnchor = {
        ...itemAt(placed, -1),
        kind: EAnchorKind.SYMMETRIC,
        handleIn: vec2Scale(handleOut, -1),
        handleOut,
      };
      showPen(store, [...anchors, pulled]);
    },
    up: () => {
      store.setGuides([]);
    },
    cancel: () => {
      store.setGuides([]);
      showPen(store, anchors);
    },
  };
}

/**
 * Suit le pointeur entre deux ancres posées à la plume.
 *
 * @param store - Store de l'éditeur.
 * @param input - Pointeur.
 * @internal
 */
export function penHover(store: IShapeEditorStore, input: IPointerInput): void {
  if (isPenPending(store)) showPen(store, penAnchors(store), penPoint(store, input));
}
