import { itemAt } from "../../assert";
import type { ShapeCommand } from "../../command";
import type { IShapeDocument } from "../../document";
import type { IBounds } from "../../measure";
import { EPSILON } from "../../units";
import { vec2 } from "../../vector";
import { batchOf } from "../batch-of";
import { moveSelectionCommand } from "../move-selection-command";
import { selectionBoxes } from "../selection-boxes";
import type { Selection } from "../selection-model";

/**
 * Direction dans laquelle `distributeSelectionCommand` répartit les éléments.
 *
 * @example
 * ```ts
 * distributeSelectionCommand(document, selection, EDistribution.HORIZONTAL);
 * ```
 * @since 0.2.0
 */
export const EDistribution = {
  /** De gauche à droite. */
  HORIZONTAL: "horizontal",
  /** De bas en haut. */
  VERTICAL: "vertical",
} as const;

/** Valeur possible de {@link EDistribution}. */
export type EDistribution = (typeof EDistribution)[keyof typeof EDistribution];

/**
 * Début et fin d'une boîte dans une direction.
 *
 * @param bounds - Boîte.
 * @param distribution - Direction.
 * @returns Les deux bords.
 */
function rangeOf(
  { minX, maxX, minY, maxY }: IBounds,
  distribution: EDistribution,
): readonly [number, number] {
  return distribution === EDistribution.HORIZONTAL ? [minX, maxX] : [minY, maxY];
}

/**
 * Commande qui répartit les pièces sélectionnées, ou les ancres sélectionnées s'il n'y a aucune
 * pièce, pour laisser le même intervalle entre deux voisines. La première et la dernière ne
 * bougent pas, ni une pièce ancrée ou une ancre verrouillée ; une pièce verrouillée est ignorée.
 *
 * @param document - Document.
 * @param selection - Sélection d'au moins trois éléments.
 * @param distribution - Direction.
 * @returns La commande (un `BATCH` s'il y en a plusieurs), ou `undefined` si rien ne bouge.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @example
 * ```ts
 * const command = distributeSelectionCommand(document, selection, EDistribution.VERTICAL);
 * if (command) state = execute(state, command);
 * ```
 * @since 0.2.0
 */
export function distributeSelectionCommand(
  document: IShapeDocument,
  selection: Selection,
  distribution: EDistribution,
): ShapeCommand | undefined {
  const boxes = selectionBoxes(document, selection)
    .map(({ bounds, ...box }) => ({ ...box, range: rangeOf(bounds, distribution) }))
    .sort((a, b) => a.range[0] + a.range[1] - b.range[0] - b.range[1]);
  if (boxes.length < 3) return undefined;
  const [first] = itemAt(boxes, 0).range;
  const [, last] = itemAt(boxes, -1).range;
  const filled = boxes.reduce((sum, { range: [start, end] }) => sum + end - start, 0);
  const gap = (last - first - filled) / (boxes.length - 1);
  let next = first;
  const commands = boxes.flatMap(({ item, movable, range: [start, end] }) => {
    const shift = next - start;
    next += end - start + gap;
    const delta = distribution === EDistribution.HORIZONTAL ? vec2(shift, 0) : vec2(0, shift);
    const command = moveSelectionCommand(document, [item], delta);
    return movable && command && Math.abs(shift) >= EPSILON ? [command] : [];
  });
  return batchOf(commands);
}
