import { valueOf } from "../../assert";
import { type IPart, type IShapeDocument, resolvePlacements } from "../../document";
import type { IMatrix2D } from "../../transform";

/**
 * Pièce modifiable dans l'éditeur et sa matrice de placement.
 *
 * @internal
 */
export interface IEditablePart {
  /** Pièce. */
  readonly part: IPart;
  /** Matrice pièce → document. */
  readonly matrix: IMatrix2D;
}

/**
 * Pièces non verrouillées, de la plus haute (dernière dessinée) à la plus basse : l'ordre dans
 * lequel un clic les atteint.
 *
 * @param document - Document.
 * @returns Les pièces et leurs matrices.
 * @throws {@link ShapeError} Voir `resolvePlacements`.
 * @internal
 */
export function editableParts(document: IShapeDocument): IEditablePart[] {
  const matrices = resolvePlacements(document);
  return document.parts
    .filter((part) => !part.locked)
    .reverse()
    .map((part) => ({ part, matrix: valueOf(matrices, part.id) }));
}
