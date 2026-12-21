import { createCirclePath, createRectanglePath, createRegularPolygonPath } from "../../create";
import type { IPath } from "../../path";
import { createSnapIndex } from "../../snap";
import { type IVec2, vec2, vec2Distance, vec2Sub } from "../../vector";
import { addShape } from "../add-shape";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { formatLength } from "../format-length";
import { DRAG_THRESHOLD, type IGesture, type IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import type { IShapeEditorStore } from "../shape-editor-store";

/** Plus petite dimension dessinée (mm) : en dessous, le glisser est un clic raté. */
const MIN_SIZE = 0.01;

/** Forme dessinée entre le départ et le pointeur. */
interface IDrawing {
  /** Dimensions de la forme (mm) : largeur et hauteur, ou diamètre. */
  readonly sizes: readonly number[];
  /** Construit le tracé (une fois la forme assez grande). */
  readonly path: (createId: () => string) => IPath;
}

/** Outil de dessin par glisser. */
type DragTool =
  typeof EEditorTool.RECTANGLE | typeof EEditorTool.CIRCLE | typeof EEditorTool.POLYGON;

/** Forme de chaque outil. */
const DRAWINGS: Readonly<
  Record<
    DragTool,
    (
      from: IVec2,
      to: IVec2,
      options: { readonly shift: boolean; readonly sides: number },
    ) => IDrawing
  >
> = {
  [EEditorTool.RECTANGLE]: (from, to, { shift }) => {
    const delta = vec2Sub(to, from);
    const side = Math.max(Math.abs(delta.x), Math.abs(delta.y));
    const width = shift ? side : Math.abs(delta.x);
    const height = shift ? side : Math.abs(delta.y);
    const corner = vec2(
      delta.x < 0 ? from.x - width : from.x,
      delta.y < 0 ? from.y - height : from.y,
    );
    return {
      sizes: [width, height],
      path: (createId) => createRectanglePath(corner, width, height, { createId }),
    };
  },
  [EEditorTool.CIRCLE]: (from, to) => {
    const radius = vec2Distance(from, to);
    return {
      sizes: [2 * radius],
      path: (createId) => createCirclePath(from, radius, { createId }),
    };
  },
  [EEditorTool.POLYGON]: (from, to, { sides }) => {
    const radius = vec2Distance(from, to);
    const rotation = Math.atan2(to.y - from.y, to.x - from.x);
    return {
      sizes: [2 * radius],
      path: (createId) => createRegularPolygonPath(from, radius, sides, { rotation, createId }),
    };
  },
};

/**
 * Dimensions affichées : « 40 mm × 20 mm », ou « Ø 30 mm ».
 *
 * @param store - Store de l'éditeur.
 * @param sizes - Dimensions (mm).
 * @returns Le texte.
 */
function sizeText(store: IShapeEditorStore, sizes: readonly number[]): string {
  const { displayUnit } = store.getState().editor.document;
  const texts = sizes.map((size) => formatLength(size, displayUnit, store.locale.decimalSeparator));
  return texts.length === 1 ? `Ø ${texts.join("")}` : texts.join(" × ");
}

/**
 * Glisser qui dessine une forme : aperçu avec ses dimensions, puis pièce ajoutée au
 * relâchement. Les deux points sont aimantés.
 *
 * @param context - Contexte du geste.
 * @param tool - Outil.
 * @returns Le geste.
 */
function drawGesture({ store, start }: IGestureContext, tool: DragTool): IGesture {
  const index = createSnapIndex(store.getState().editor.document);
  const from = snapGesturePoint(store, index, {
    point: start.point,
    origin: start.point,
    bypass: start.alt,
  });
  const sides = store.getState().drawing.polygonSides;
  let drawing: IDrawing | undefined;
  const reset = (): void => {
    store.setGuides([]);
    store.setPreview(undefined);
  };
  return {
    move: (input) => {
      if (!drawing && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      const to = snapGesturePoint(store, index, {
        point: input.point,
        origin: from,
        bypass: input.alt,
      });
      const next = DRAWINGS[tool](from, to, { shift: input.shift, sides });
      drawing = next;
      if (next.sizes.some((size) => size < MIN_SIZE)) return;
      let rank = 0;
      store.setPreview({
        kind: EEditorPreviewKind.SHAPE,
        from,
        to,
        path: next.path(() => `preview-${String(rank++)}`),
        text: sizeText(store, next.sizes),
      });
    },
    up: () => {
      reset();
      if (!drawing || drawing.sizes.some((size) => size < MIN_SIZE)) {
        store.announce(store.locale.announce.drawTooSmall);
        return;
      }
      const { sizes, path } = drawing;
      addShape(store, path(store.createId), store.locale.shapes[tool], sizeText(store, sizes));
    },
    cancel: reset,
  };
}

/**
 * Outil Rectangle : glisser d'un coin à l'autre (Maj : carré).
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 * @internal
 */
export function rectangleGesture(context: IGestureContext): IGesture {
  return drawGesture(context, EEditorTool.RECTANGLE);
}

/**
 * Outil Cercle : glisser depuis le centre.
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 * @internal
 */
export function circleGesture(context: IGestureContext): IGesture {
  return drawGesture(context, EEditorTool.CIRCLE);
}

/**
 * Outil Polygone : glisser du centre vers un sommet, avec le nombre de côtés choisi
 * (`IDrawSettings.polygonSides`).
 *
 * @param context - Contexte du geste.
 * @returns Le geste.
 * @internal
 */
export function polygonGesture(context: IGestureContext): IGesture {
  return drawGesture(context, EEditorTool.POLYGON);
}
