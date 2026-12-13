import { EShapeErrorCode, ShapeError } from "../../errors";

/**
 * Lit la valeur d'une clé qu'un algorithme sait présente dans une table.
 *
 * Remplace l'assertion non nulle (`map.get(key)!`, interdite par ESLint) : une clé absente
 * trahit une incohérence et lève une erreur explicite.
 *
 * @typeParam K - Type des clés.
 * @typeParam V - Type des valeurs.
 * @param map - Table lue.
 * @param key - Clé.
 * @returns La valeur.
 * @throws {@link ShapeError} `INVALID_ARGUMENT` si la clé est absente.
 * @internal
 */
export function valueOf<K, V>(map: ReadonlyMap<K, V>, key: K): V {
  if (!map.has(key)) {
    throw new ShapeError(EShapeErrorCode.INVALID_ARGUMENT, `Clé absente : ${String(key)}.`, {
      key,
    });
  }
  return map.get(key) as V;
}
