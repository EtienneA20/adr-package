import type { ShapeCommand } from "../../command";
import type { IShapeDocument } from "../../document";
import type { IBounds } from "../../measure";
import { EPSILON } from "../../units";
import { type IVec2, vec2, vec2Length } from "../../vector";
import { batchOf } from "../batch-of";
import { moveSelectionCommand } from "../move-selection-command";
import { selectionBoxes, unionBounds } from "../selection-boxes";
import type { Selection } from "../selection-model";

/**
 * Bord ou axe sur lequel `alignSelectionCommand` aligne les éléments.
 *
 * @example
 * ```ts
 * alignSelectionCommand(document, selection, EAlignment.LEFT);
 * ```
 * @since 0.2.0
 */
export const EAlignment = {
  /** Bords gauches. */
  LEFT: "left",
  /** Milieux, sur une même verticale. */
  CENTER_X: "center-x",
  /** Bords droits. */
  RIGHT: "right",
  /** Bords hauts. */
  TOP: "top",
  /** Milieux, sur une même horizontale. */
  CENTER_Y: "center-y",
  /** Bords bas. */
  BOTTOM: "bottom",
} as const;

/** Valeur possible de {@link EAlignment}. */
export type EAlignment = (typeof EAlignment)[keyof typeof EAlignment];

/** Déplacement qui aligne une boîte sur la boîte de la sélection. */
const SHIFTS: Readonly<Record<EAlignment, (all: IBounds, box: IBounds) => IVec2>> = {
  [EAlignment.LEFT]: (all, box) => vec2(all.minX - box.minX, 0),
  [EAlignment.CENTER_X]: (all, box) => vec2((all.minX + all.maxX - box.minX - box.maxX) / 2, 0),
  [EAlignment.RIGHT]: (all, box) => vec2(all.maxX - box.maxX, 0),
  [EAlignment.TOP]: (all, box) => vec2(0, all.maxY - box.maxY),
  [EAlignment.CENTER_Y]: (all, box) => vec2(0, (all.minY + all.maxY - box.minY - box.maxY) / 2),
  [EAlignment.BOTTOM]: (all, box) => vec2(0, all.minY - box.minY),
};

/**
 * Commande qui aligne les pièces sélectionnées, ou les ancres sélectionnées s'il n'y a aucune
 * pièce, sur la boîte englobante de l'ensemble. Une pièce ancrée ou une ancre verrouillée compte
 * dans cette boîte mais ne bouge pas ; une pièce verrouillée est ignorée.
 *
 * @param document - Document.
 * @param selection - Sélection d'au moins deux éléments.
 * @param alignment - Bord ou axe.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * const command = alignSelectionCommand(document, selection, EAlignment.BOTTOM);
 * if (command) state = execute(state, command);
 * ```
 * @since 0.2.0
 */
export function alignSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  alignment: EAlignment,
): ShapeCommand | undefined {
  const boxes = selectionBoxes(document, selection);
  if (boxes.length < 2) return undefined;
  const all = unionBounds(boxes.map(({ bounds }) => bounds));
  const commands = boxes.flatMap(({ item, bounds, movable }) => {
    const delta = SHIFTS[alignment](all, bounds);
    const command = moveSelectionCommand(document, [item], delta);
    return movable && command && vec2Length(delta) >= EPSILON ? [command] : [];
  });
  return batchOf(commands);
}
