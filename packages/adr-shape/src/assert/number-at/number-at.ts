import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Nombre à un index d'un tableau de nombres, avec contrôle : la variante d'`itemAt` des
 * boucles de calcul (maillage). `itemAt` lit tous les genres de tableaux, si bien que V8 rend
 * sa lecture indexée générique, donc lente ; réservée aux `number[]`, celle-ci reste
 * spécialisée et rapide.
 *
 * @param array - Tableau lu.
 * @param index - Index de l'élément (positif ou nul).
 * @returns Le nombre.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'index est hors limites.
 * @internal
 */
export function numberAt(array: readonly number[], index: number): number {
  const item = array[index];
  if (item === undefined) {
    throw new ShapeError(
      EShapeErrorCode.INVALID_ARGUMENT,
      `Index ${String(index)} hors limites (longueur : ${String(array.length)}).`,
      { index, length: array.length },
    );
  }
  return item;
}
