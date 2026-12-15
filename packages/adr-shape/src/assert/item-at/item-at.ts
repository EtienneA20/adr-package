import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Lit l'élément d'un tableau (ou d'un tableau typé) à un index que l'algorithme sait valide.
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
export function itemAt<T>(array: ArrayLike<T>, index: number): T {
  // Lecture indexée plutôt que `Array.prototype.at` : appelée dans les boucles du maillage sur
  // des tableaux et des tableaux typés, elle reste rapide là où `at` est un appel de fonction.
  const item: T | undefined = array[index < 0 ? array.length + index : index];
  if (item === undefined) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Index ${String(index)} hors limites (longueur : ${String(array.length)}).`,
      { index, length: array.length },
    );
  }
  return item;
}
