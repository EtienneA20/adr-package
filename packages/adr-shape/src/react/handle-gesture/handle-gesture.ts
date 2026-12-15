import { itemAt, valueOf } from "../../assert";
import { EShapeCommandType, type ShapeCommand } from "../../command";
import { findPart, type IAnchorRef, type IShapeDocument, resolvePlacements } from "../../document";
import type { EHandleSide } from "../../edit";
import { anchorIndex, findPathOfAnchor, type IAnchor } from "../../path";
import { createSnapIndex } from "../../snap";
import { applyToPoint, applyToVector, type IMatrix2D, invertMatrix } from "../../transform";
import { type IVec2, vec2Add, vec2Distance, vec2Sub } from "../../vector";
import { DRAG_THRESHOLD, type IGesture, type IGestureContext } from "../gesture";
import { snapGesturePoint } from "../gesture-snap";
import { safeExecute } from "../safe-execute";

/**
 * Ancre et repère de sa pièce : de quoi convertir un point du document en poignée locale.
 *
 * @internal
 */
export interface IAnchorFrame {
  /** Ancre. */
  readonly anchor: IAnchor;
  /** Position de l'ancre dans le document (mm). */
  readonly origin: IVec2;
  /** Inverse du placement de la pièce (document → pièce). */
  readonly inverse: IMatrix2D;
}

/**
 * Ancre et repère de sa pièce.
 *
 * @param document - Document.
 * @param ref - Ancre.
 * @returns Le repère.
 * @throws {@link ShapeError} `PART_NOT_FOUND` ou `ANCHOR_NOT_FOUND` si l'ancre n'existe pas.
 * @internal
 */
export function anchorFrame(document: IShapeDocument, ref: IAnchorRef): IAnchorFrame {
  const part = findPart(document, ref.partId);
  const matrix = valueOf(resolvePlacements(document), part.id);
  // Sur le tracé extérieur par défaut : anchorIndex y lève alors ANCHOR_NOT_FOUND.
  const path = findPathOfAnchor(part.contour, ref.anchorId) ?? part.contour.outer;
  const anchor = itemAt(path.anchors, anchorIndex(path, ref.anchorId));
  return { anchor, origin: applyToPoint(matrix, anchor.position), inverse: invertMatrix(matrix) };
}

/**
 * Poignée tirée et options du geste.
 *
 * @internal
 */
export interface IHandleGestureOptions extends IAnchorRef {
  /** Poignée modifiée. */
  readonly side: EHandleSide;
  /** Point qui suit le pointeur (extrémité de la poignée, ou l'ancre). */
  readonly grab: IVec2;
  /** Libellé de l'entrée d'historique. */
  readonly label: string;
  /** Commande exécutée au début du glisser, dans la même entrée (changement de type). */
  readonly prepare?: ShapeCommand;
  /** Appelé au relâchement d'un appui qui n'a pas glissé. */
  readonly onClick?: () => void;
}

/**
 * Glisser d'une poignée : l'extrémité suit le pointeur, aimantée (angle compris, autour de
 * l'ancre) ; le type de l'ancre est respecté par `SET_HANDLE`. Tout le glisser forme une
 * entrée d'historique ; une interruption l'annule.
 *
 * @param context - Contexte du geste.
 * @param options - Poignée et options.
 * @returns Le geste, ou `undefined` si l'ancre est verrouillée (refus annoncé).
 * @throws {@link ShapeError} Voir `anchorFrame`.
 * @internal
 */
export function handleGesture(
  context: IGestureContext,
  options: IHandleGestureOptions,
): IGesture | undefined {
  const { store, start, group } = context;
  const { partId, anchorId, side, grab, label } = options;
  const document = store.getState().editor.document;
  const { anchor, origin, inverse } = anchorFrame(document, options);
  if (anchor.locked) {
    store.announce(store.locale.announce.anchorLocked);
    return undefined;
  }
  const index = createSnapIndex(document, { exclude: [{ partId, anchorId }] });
  let dragging = false;
  let changed = false;
  return {
    move: (input) => {
      if (!dragging && vec2Distance(input.screen, start.screen) < DRAG_THRESHOLD) return;
      if (!dragging && options.prepare)
        changed = safeExecute(store, options.prepare, { group, label });
      dragging = true;
      const target = vec2Add(grab, vec2Sub(input.point, start.point));
      const point = snapGesturePoint(store, index, { point: target, origin, bypass: input.alt });
      const handle = applyToVector(inverse, vec2Sub(point, origin));
      const command = { type: EShapeCommandType.SET_HANDLE, partId, anchorId, side, handle };
      changed = safeExecute(store, command, { group, label }) || changed;
    },
    up: () => {
      store.setGuides([]);
      if (!dragging) options.onClick?.();
    },
    cancel: () => {
      store.setGuides([]);
      if (changed) store.undo();
    },
  };
}
