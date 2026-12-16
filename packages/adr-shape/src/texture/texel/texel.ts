import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Lève l'erreur d'un index hors limites.
 *
 * @param index - Index lu.
 * @param length - Longueur du tableau.
 * @throws {@link ShapeError} `INVALID_ARGUMENT`, toujours.
 */
function outOfRange(index: number, length: number): never {
  throw new ShapeError(
    EShapeErrorCode.INVALID_ARGUMENT,
    `Index ${String(index)} hors limites (longueur : ${String(length)}).`,
    { index, length },
  );
}

// Trois accesseurs d'un seul type chacun, plutôt que `itemAt` : appelé sur des tableaux de
// types différents, `itemAt` est mégamorphe et V8 ne l'intègre plus dans les boucles ; ceux-ci
// le sont, ce qui divise par deux la durée des algorithmes sur une image de 1024 × 1024.

/**
 * Lit une composante d'un tampon de pixels.
 *
 * @param data - Pixels.
 * @param index - Index, valide par construction.
 * @returns La composante.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'index est hors limites.
 * @internal
 */
export function byteAt(data: Uint8ClampedArray, index: number): number {
  return data[index] ?? outOfRange(index, data.length);
}

/**
 * Lit une valeur d'une grille de réels.
 *
 * @param values - Valeurs.
 * @param index - Index, valide par construction.
 * @returns La valeur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'index est hors limites.
 * @internal
 */
export function realAt(values: Float64Array, index: number): number {
  return values[index] ?? outOfRange(index, values.length);
}

/**
 * Lit un index d'une table d'indices.
 *
 * @param table - Table.
 * @param index - Index, valide par construction.
 * @returns La valeur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si l'index est hors limites.
 * @internal
 */
export function indexAt(table: Int32Array, index: number): number {
  return table[index] ?? outOfRange(index, table.length);
}
