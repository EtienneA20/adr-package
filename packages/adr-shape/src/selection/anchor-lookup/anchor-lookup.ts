import { itemAt } from "../../assert";
import type { IPart } from "../../document";
import { anchorIndex, findPathOfAnchor, type IAnchor, type IPath } from "../../path";

/**
 * Ancre d'une pièce et son tracé.
 *
 * @internal
 */
export interface IAnchorLookup {
  /** Tracé de l'ancre. */
  readonly path: IPath;
  /** Index de l'ancre dans son tracé. */
  readonly index: number;
  /** Ancre. */
  readonly anchor: IAnchor;
}

/**
 * Cherche une ancre dans le contour d'une pièce.
 *
 * @param part - Pièce.
 * @param anchorId - Identifiant de l'ancre.
 * @returns L'ancre, son tracé et son index, ou `undefined` si elle n'existe pas.
 * @internal
 */
export function anchorLookup(part: IPart, anchorId: string): IAnchorLookup | undefined {
  const path = findPathOfAnchor(part.contour, anchorId);
  if (!path) return undefined;
  const index = anchorIndex(path, anchorId);
  return { path, index, anchor: itemAt(path.anchors, index) };
}

/**
 * Ancre qui suit une ancre dans son tracé fermé (fin du segment qui en part).
 *
 * @param lookup - Ancre.
 * @returns L'ancre suivante.
 * @internal
 */
export function nextAnchor(lookup: IAnchorLookup): IAnchor {
  return itemAt(lookup.path.anchors, (lookup.index + 1) % lookup.path.anchors.length);
}
