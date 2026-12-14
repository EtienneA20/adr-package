import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Lit l'élément d'un tableau à un index que l'algorithme sait valide.
 *
 * Remplace l'assertion non nulle (`array[index]!`, interdite par ESLint) : un index hors
 * limites trahit un tracé incohérent et lève une erreur explicite plutôt que de propager
 * `undefined` dans les calculs.
 *
 * @typeParam T - Type des éléments.
 * @param array - Tableau lu.
 * @param index - Index de l'élément (négatif : depuis la fin, comme `Array.prototype.at`).
 * @returns L'élément.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'index est hors limites.
 * @internal
 */
export function itemAt<T>(array: readonly T[], index: number): T {
  const item = array.at(index);
  if (item === undefined) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Index ${String(index)} hors limites (longueur : ${String(array.length)}).`,
      { index, length: array.length },
    );
  }
  return item;
}
