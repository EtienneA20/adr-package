import { EShapeCommandType } from "../../command";
import { dimensionText, measureDimension } from "../../dimension";
import {
  EDimensionDrive,
  EDimensionKind,
  type IDistanceDimension,
  type IReferenceImage,
  type IShapeDocument,
} from "../../document";
import { referenceMatrix } from "../../reference";
import { applyToPoint, invertMatrix } from "../../transform";
import { EPSILON } from "../../units";
import { type IVec2, vec2Distance } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import type { IGestureContext } from "../gesture";
import { fillTemplate } from "../locale-message";
import { pointTargetAt } from "../point-target";
import type { IPointerInput } from "../pointer-input";
import { safeExecute } from "../safe-execute";
import type { IShapeEditorStore } from "../shape-editor-store";

/** Décalage d'une cote créée à la souris (pixels), converti au zoom courant. */
const DIMENSION_OFFSET = 24;

/**
 * Crée la cote de distance entre deux points : pilotante par mise à l'échelle sur une même
 * pièce, par déplacement entre deux pièces ; annoncée avec sa valeur.
 *
 * @param store - Store de l'éditeur.
 * @param from - Premier point.
 * @param to - Second point.
 */
function addDistance(
  store: IShapeEditorStore,
  from: IDistanceDimension["from"],
  to: IDistanceDimension["to"],
): void {
  const { zoom } = store.getState().viewport;
  const dimension: IDistanceDimension = {
    id: store.createId(),
    kind: EDimensionKind.DISTANCE,
    from,
    to,
    offset: DIMENSION_OFFSET / zoom,
    drive: from.partId === to.partId ? EDimensionDrive.SCALE : EDimensionDrive.MOVE,
  };
  const command = { type: EShapeCommandType.SET_DIMENSION, dimension };
  if (!safeExecute(store, command, { label: store.locale.actions.addDimension })) return;
  const { document } = store.getState().editor;
  const text = dimensionText(
    dimension,
    measureDimension(document, dimension),
    document.displayUnit,
    {
      decimalSeparator: store.locale.decimalSeparator,
    },
  );
  store.announce(fillTemplate(store.locale.announce.dimension, { text }));
}

/**
 * Outil Cote : le premier clic sur une ancre ou un point nommé ouvre l'aperçu, le second
 * ajoute la cote de distance (Échap ou un changement d'outil abandonne). Un clic hors de tout
 * point, ou sur le premier point, ne fait rien.
 *
 * @param context - Contexte du geste.
 * @returns `undefined` : l'action est immédiate.
 * @internal
 */
export function dimensionGesture({ store, start, tolerance }: IGestureContext): undefined {
  const { editor, preview } = store.getState();
  const target = pointTargetAt(editor.document, start.point, tolerance);
  if (!target) return undefined;
  const first =
    preview?.kind === EEditorPreviewKind.DIMENSION
      ? pointTargetAt(editor.document, preview.from, EPSILON)
      : undefined;
  if (!first) {
    const { position } = target;
    store.setPreview({ kind: EEditorPreviewKind.DIMENSION, from: position, to: position });
    return undefined;
  }
  if (vec2Distance(first.position, target.position) < EPSILON) return undefined;
  store.setPreview(undefined);
  addDistance(store, first.ref, target.ref);
  return undefined;
}

/**
 * Suit le pointeur pendant une cote en attente de son second point, aimanté sur les points
 * repérables.
 *
 * @param store - Store de l'éditeur.
 * @param input - Pointeur.
 * @param tolerance - Tolérance d'atteinte (mm).
 * @internal
 */
export function dimensionHover(
  store: IShapeEditorStore,
  input: IPointerInput,
  tolerance: number,
): void {
  const { editor, preview } = store.getState();
  if (preview?.kind !== EEditorPreviewKind.DIMENSION) return;
  const target = pointTargetAt(editor.document, input.point, tolerance);
  store.setPreview({ ...preview, to: target?.position ?? input.point });
}

/**
 * Calque de référence visible, non verrouillé, le plus haut sous un point.
 *
 * @param document - Document.
 * @param point - Point (mm).
 * @returns Le calque, ou `undefined`.
 */
function referenceAt(document: IShapeDocument, point: IVec2): IReferenceImage | undefined {
  // Le dernier calque est dessiné au-dessus : on cherche depuis la fin.
  return [...document.references].reverse().find((reference) => {
    if (!reference.visible || reference.locked) return false;
    const pixel = applyToPoint(invertMatrix(referenceMatrix(reference)), point);
    return (
      pixel.x >= 0 && pixel.y >= 0 && pixel.x <= reference.width && pixel.y <= reference.height
    );
  });
}

/**
 * Outil Calibrer : le premier clic sur un calque de référence ouvre l'aperçu, le second
 * demande la distance réelle entre les deux points (`requestCalibration`).
 *
 * @param context - Contexte du geste.
 * @returns `undefined` : l'action est immédiate.
 * @internal
 */
export function calibrateGesture({ store, start }: IGestureContext): undefined {
  const { editor, preview } = store.getState();
  if (preview?.kind !== EEditorPreviewKind.CALIBRATE) {
    if (referenceAt(editor.document, start.point)) {
      store.setPreview({ kind: EEditorPreviewKind.CALIBRATE, from: start.point, to: start.point });
    }
    return undefined;
  }
  const reference = referenceAt(editor.document, preview.from);
  if (vec2Distance(preview.from, start.point) < EPSILON) return undefined;
  store.setPreview(undefined);
  if (reference) {
    store.requestCalibration({ referenceId: reference.id, a: preview.from, b: start.point });
  }
  return undefined;
}

/**
 * Suit le pointeur pendant une calibration en attente de son second point.
 *
 * @param store - Store de l'éditeur.
 * @param input - Pointeur.
 * @internal
 */
export function calibrateHover(store: IShapeEditorStore, input: IPointerInput): void {
  const { preview } = store.getState();
  if (preview?.kind === EEditorPreviewKind.CALIBRATE)
    store.setPreview({ ...preview, to: input.point });
}
