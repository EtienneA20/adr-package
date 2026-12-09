import { removeAccents } from "@etiennea20/adr-misc";
import {
  type FilterNode,
  type IFilterCondition,
  isFilterCondition,
} from "@etiennea20/adr-misc/contract";

import type { IDataTableColumn } from "../data-table-types";
import type { ITableQuery } from "../table-query";

/**
 * Valeur brute d'une cellule : `value(row)`, sinon la propriété `field` de la ligne.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param column - Colonne.
 * @param row - Ligne.
 * @returns La valeur.
 * @internal
 */
export function cellValue<TRow>(column: IDataTableColumn<TRow>, row: TRow): unknown {
  return column.value ? column.value(row) : (row as Record<string, unknown>)[column.field];
}

/**
 * Texte d'une valeur de cellule : texte, nombre ou booléen convertis, objet en JSON, `""`
 * pour une valeur absente.
 *
 * @param value - Valeur.
 * @returns Le texte.
 * @internal
 */
export function cellText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return value === null || value === undefined ? "" : JSON.stringify(value);
}

/**
 * Texte replié d'une valeur (minuscules, sans accents) pour la recherche.
 *
 * @param value - Valeur.
 * @returns Le texte replié.
 */
function fold(value: unknown): string {
  return removeAccents(cellText(value)).toLowerCase();
}

/**
 * Compare deux valeurs : nombres et dates dans l'ordre naturel, textes en français avec
 * chiffres, valeurs absentes en dernier.
 *
 * @param a - Première valeur.
 * @param b - Seconde valeur.
 * @returns Négatif, nul ou positif.
 */
function compare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return fold(a).localeCompare(fold(b), "fr", { numeric: true });
}

/**
 * Compare une valeur à une valeur de filtre comme le serveur (`applyCriteriaInMemory` d'adr-misc) :
 * `NaN` pour une valeur absente ou d'un autre type, si bien qu'elle ne satisfait que `ne`,
 * `nin` et `isNull`.
 *
 * @param value - Valeur de la ligne.
 * @param target - Valeur du filtre.
 * @returns Négatif, nul, positif, ou `NaN`.
 */
function filterCompare(value: unknown, target: unknown): number {
  if (value === null || value === undefined || typeof value !== typeof target) return Number.NaN;
  return compare(value, target);
}

/**
 * Évalue une condition de filtre sur une valeur, comme le serveur le ferait.
 *
 * @param condition - Condition du contrat de liste.
 * @param value - Valeur de la ligne.
 * @returns `true` si la condition est vérifiée.
 */
function matchCondition(condition: IFilterCondition, value: unknown): boolean {
  const target = condition.value;
  const list = Array.isArray(target) ? (target as readonly unknown[]) : [target];
  const text = fold(value);
  const checks: Record<string, () => boolean> = {
    eq: () => filterCompare(value, target) === 0,
    ne: () => filterCompare(value, target) !== 0,
    gt: () => filterCompare(value, target) > 0,
    gte: () => filterCompare(value, target) >= 0,
    lt: () => filterCompare(value, target) < 0,
    lte: () => filterCompare(value, target) <= 0,
    between: () => filterCompare(value, list[0]) >= 0 && filterCompare(value, list[1]) <= 0,
    in: () => list.some((item) => filterCompare(value, item) === 0),
    nin: () => !list.some((item) => filterCompare(value, item) === 0),
    contains: () => text.includes(fold(target)),
    startsWith: () => text.startsWith(fold(target)),
    endsWith: () => text.endsWith(fold(target)),
    isNull: () => (value === null || value === undefined) === (target === true),
  };
  return checks[condition.op]?.() ?? false;
}

/**
 * Évalue un arbre de filtre (`and`, `or`, `not`) sur une ligne.
 *
 * @param node - Arbre de filtre.
 * @param valueOf - Valeur d'un champ de la ligne.
 * @returns `true` si la ligne correspond.
 * @internal
 */
export function matchFilter(node: FilterNode, valueOf: (field: string) => unknown): boolean {
  if (isFilterCondition(node)) return matchCondition(node, valueOf(node.field));
  if ("and" in node) return node.and.every((child) => matchFilter(child, valueOf));
  if ("or" in node) return node.or.some((child) => matchFilter(child, valueOf));
  return !matchFilter(node.not, valueOf);
}

/**
 * Applique la requête aux lignes en mémoire (mode local) : recherche dans les colonnes, filtre,
 * tri multiple, puis découpage de la page.
 *
 * @typeParam TRow - Type d'une ligne.
 * @param rows - Toutes les lignes.
 * @param columns - Colonnes du tableau.
 * @param query - Requête du tableau.
 * @returns Les lignes de la page et le nombre total de lignes retenues.
 * @internal
 */
export function applyClientQuery<TRow>(
  rows: readonly TRow[],
  columns: readonly IDataTableColumn<TRow>[],
  query: ITableQuery,
): { pageRows: TRow[]; total: number } {
  const byField = new Map(columns.map((column) => [column.field, column]));
  const valueOf = (row: TRow) => (field: string) => {
    const column = byField.get(field);
    return column ? cellValue(column, row) : (row as Record<string, unknown>)[field];
  };
  const search = fold(query.q ?? "").trim();
  const kept = rows
    .filter(
      (row) =>
        search === "" || columns.some((column) => fold(cellValue(column, row)).includes(search)),
    )
    .filter((row) => !query.filter || matchFilter(query.filter, valueOf(row)));
  const sorted = [...kept].sort((a, b) => {
    for (const { field, direction } of query.sort) {
      const order = compare(valueOf(a)(field), valueOf(b)(field));
      if (order !== 0) return direction === "desc" ? -order : order;
    }
    return 0;
  });
  const start = (query.page - 1) * query.pageSize;
  return { pageRows: sorted.slice(start, start + query.pageSize), total: sorted.length };
}
