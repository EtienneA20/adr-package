import type { IDxfEntity, IDxfPair } from "../dxf-reader";

/**
 * Valeur numérique du premier groupe d'un code, ou une valeur par défaut.
 *
 * @param pairs - Paires de l'entité.
 * @param code - Code de groupe.
 * @param fallback - Valeur si le groupe est absent ou n'est pas un nombre fini.
 * @returns La valeur.
 * @internal
 */
export function dxfNumber(pairs: readonly IDxfPair[], code: number, fallback = 0): number {
  const value = Number(pairs.find((pair) => pair.code === code)?.value);
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Valeurs numériques de tous les groupes d'un code, dans l'ordre (nœuds, poids d'une spline).
 *
 * @param pairs - Paires de l'entité.
 * @param code - Code de groupe.
 * @returns Les valeurs (`NaN` pour une valeur illisible).
 * @internal
 */
export function dxfNumbers(pairs: readonly IDxfPair[], code: number): number[] {
  return pairs.filter((pair) => pair.code === code).map(({ value }) => Number(value));
}

/**
 * Libellé d'une entité pour les avertissements : son type, et son handle (groupe 5) s'il existe.
 *
 * @param entity - Entité.
 * @returns Le libellé, par exemple `SPLINE #2A`.
 * @internal
 */
export function dxfLabel(entity: IDxfEntity): string {
  const handle = entity.pairs.find(({ code }) => code === 5)?.value;
  return handle === undefined ? entity.type : `${entity.type} #${handle}`;
}

/**
 * Calque d'une entité (groupe 8, « 0 » par défaut).
 *
 * @param entity - Entité.
 * @returns Le nom du calque.
 * @internal
 */
export function dxfLayer(entity: IDxfEntity): string {
  return entity.pairs.find(({ code }) => code === 8)?.value ?? "0";
}
