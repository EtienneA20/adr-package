import { type SQL, sql } from "drizzle-orm";

import type { ICriteriaOrder } from "../../criteria";
import type { IDrizzleCriteriaOptions } from "../drizzle-criteria-options";
import { drizzleColumnOf } from "../drizzle-operand";

/**
 * Traduit le tri de critères de liste (`criteria.orderBy`) en clauses `ORDER BY` de Drizzle.
 *
 * À utiliser avec `toDrizzleWhere` : `.orderBy(...toDrizzleOrderBy(criteria.orderBy, options))`.
 * Les valeurs `NULL` sont placées comme dans `applyCriteriaInMemory` et par défaut en
 * PostgreSQL : en dernier en ordre croissant, en premier en décroissant (`NULLS LAST` /
 * `NULLS FIRST`, explicites pour SQLite qui fait l'inverse). Les textes suivent la collation de
 * la base (binaire par défaut en SQLite), et non `localeCompare("fr")` comme en mémoire.
 *
 * @param orderBy - Tri des critères (`criteria.orderBy`), par ordre de priorité.
 * @param options - Base ciblée et colonne de chaque chemin.
 * @returns Les clauses de tri (tableau vide sans tri).
 * @throws {@link ListQueryConfigError} Si un chemin n'a pas de colonne dans `options.columns`.
 * @example
 * ```ts
 * const rows = await db
 *   .select()
 *   .from(todos)
 *   .orderBy(...toDrizzleOrderBy(criteria.orderBy, todoSql))
 *   .limit(criteria.take)
 *   .offset(criteria.skip);
 * ```
 * @since 0.6.0
 */
export function toDrizzleOrderBy(
  orderBy: readonly ICriteriaOrder[],
  options: IDrizzleCriteriaOptions,
): SQL[] {
  return orderBy.map(({ path, direction }) => {
    const column = drizzleColumnOf(options, path);
    return direction === "desc" ? sql`${column} desc nulls first` : sql`${column} asc nulls last`;
  });
}
