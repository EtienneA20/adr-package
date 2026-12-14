import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Renvoie une valeur qu'un algorithme sait définie.
 *
 * Remplace l'assertion non nulle (`value!`, interdite par ESLint) quand un type admet
 * `undefined` dans un cas que l'appelant a exclu (par exemple le report d'une position sur un
 * tracé fermé, qui ne la perd jamais) : une valeur absente trahit une incohérence et lève une
 * erreur explicite.
 *
 * @typeParam T - Type de la valeur.
 * @param value - Valeur.
 * @param what - Nom de la valeur, pour le message.
 * @returns La valeur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la valeur est `undefined`.
 * @internal
 */
export function defined<T>(value: T | undefined, what: string): T {
  if (value === undefined) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, `Valeur absente : ${what}.`, { what });
  }
  return value;
}
