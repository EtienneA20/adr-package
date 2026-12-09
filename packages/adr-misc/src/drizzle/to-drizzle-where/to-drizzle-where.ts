import {
  and,
  between,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  ne,
  not,
  notInArray,
  or,
  type SQL,
  sql,
  type SQLWrapper,
} from "drizzle-orm";

import type { CriteriaNode, CriteriaValue, ICriteriaCondition } from "../../criteria";
import type { IDrizzleCriteriaOptions } from "../drizzle-criteria-options";
import { EDrizzleDialect } from "../drizzle-dialect";
import { drizzleColumnOf, drizzleValueOf } from "../drizzle-operand";

type TextOperator = "contains" | "startsWith" | "endsWith";

/**
 * Motif `LIKE` : jokers de la saisie (`%`, `_`, `\`) échappés par `\`.
 *
 * @param op - Opérateur de texte.
 * @param text - Texte cherché.
 * @returns Le motif.
 */
function likePattern(op: TextOperator, text: string): string {
  const escaped = text.replace(/[\\%_]/g, (character) => `\\${character}`);
  if (op === "startsWith") return `${escaped}%`;
  if (op === "endsWith") return `%${escaped}`;
  return `%${escaped}%`;
}

/**
 * Motif `GLOB` (SQLite, sensible à la casse) : jokers de la saisie (`*`, `?`, `[`) entre crochets.
 *
 * @param op - Opérateur de texte.
 * @param text - Texte cherché.
 * @returns Le motif.
 */
function globPattern(op: TextOperator, text: string): string {
  const escaped = text.replace(/[*?[]/g, (character) => `[${character}]`);
  if (op === "startsWith") return `${escaped}*`;
  if (op === "endsWith") return `*${escaped}`;
  return `*${escaped}*`;
}

/**
 * Recherche de texte. Pourquoi selon la base : `LIKE` ignore la casse (ASCII) en SQLite mais la
 * respecte en PostgreSQL ; on choisit donc `ILIKE` / `LIKE` en PostgreSQL et `LIKE` / `GLOB` en
 * SQLite, pour le même résultat que le filtre en mémoire.
 *
 * @param column - Colonne cherchée.
 * @param condition - Condition de texte.
 * @param dialect - Base ciblée.
 * @returns La condition SQL.
 */
function textCondition(
  column: SQLWrapper,
  condition: ICriteriaCondition & { readonly op: TextOperator },
  dialect: EDrizzleDialect,
): SQL {
  const text = String(condition.value);
  if (dialect === EDrizzleDialect.SQLITE && condition.caseSensitive) {
    return sql`${column} GLOB ${globPattern(condition.op, text)}`;
  }
  const pattern = likePattern(condition.op, text);
  const operator =
    dialect === EDrizzleDialect.POSTGRESQL && !condition.caseSensitive ? "ILIKE" : "LIKE";
  return sql`${column} ${sql.raw(operator)} ${pattern} ESCAPE '\\'`;
}

/**
 * Valeurs d'une condition à plusieurs valeurs (`in`, `nin`, `between`).
 *
 * @param column - Colonne comparée.
 * @param value - Valeur du critère.
 * @returns Les valeurs à lier.
 */
function valuesOf(column: SQLWrapper, value: CriteriaValue): (string | number | boolean | Date)[] {
  const values = Array.isArray(value) ? (value as readonly CriteriaValue[]) : [value];
  return values.map((item) => drizzleValueOf(column, item));
}

const COMPARISONS = { eq, ne, gt, gte, lt, lte } as const;

/**
 * Condition SQL d'une condition de critères.
 *
 * @param condition - Condition.
 * @param options - Configuration Drizzle.
 * @returns La condition SQL.
 */
function conditionToSql(condition: ICriteriaCondition, options: IDrizzleCriteriaOptions): SQL {
  const column = drizzleColumnOf(options, condition.path);
  const { op, value } = condition;
  if (op === "isNull") return value === true ? isNull(column) : isNotNull(column);
  if (op === "contains" || op === "startsWith" || op === "endsWith") {
    return textCondition(column, { ...condition, op }, options.dialect);
  }
  if (op === "in") return inArray(column, valuesOf(column, value));
  if (op === "nin") return notInArray(column, valuesOf(column, value));
  if (op === "between") {
    const [min, max] = valuesOf(column, value);
    return between(column, min, max);
  }
  return COMPARISONS[op](column, drizzleValueOf(column, value));
}

/**
 * Condition SQL d'un nœud (récursif).
 *
 * @param node - Nœud de critères.
 * @param options - Configuration Drizzle.
 * @returns La condition SQL.
 */
function nodeToSql(node: CriteriaNode, options: IDrizzleCriteriaOptions): SQL {
  if ("path" in node) return conditionToSql(node, options);
  if ("not" in node) return not(nodeToSql(node.not, options));
  const children = ("and" in node ? node.and : node.or).map((child) => nodeToSql(child, options));
  // and()/or() d'une liste vide renvoient undefined : comme every / some en mémoire, un and
  // vide est toujours vrai et un or vide toujours faux.
  if ("and" in node) return and(...children) ?? sql`1 = 1`;
  return or(...children) ?? sql`1 = 0`;
}

/**
 * Traduit le filtre de critères de liste (`criteria.where`) en condition `WHERE` de Drizzle,
 * pour SQLite ou PostgreSQL.
 *
 * À utiliser dans une route de liste après `parseListQuery` (ou le décorateur `ListQuery`
 * d'adr-nest) : `.where(toDrizzleWhere(criteria.where, options))`. Même résultat que
 * `applyCriteriaInMemory` et que `toPrismaFindArgs` d'adr-nest : recherche de texte insensible à
 * la casse par défaut, jokers de la saisie échappés, dates comparées en tant que dates (texte ISO
 * pour une colonne texte), groupes `and`, `or` et `not`. Deux écarts avec l'évaluation en
 * mémoire : `ne` et `nin` excluent les valeurs `NULL` (logique SQL), et SQLite n'ignore la casse
 * que des lettres ASCII (`É` et `é` restent distincts).
 *
 * @param where - Filtre des critères (`criteria.where`), absent si la requête n'en a pas.
 * @param options - Base ciblée et colonne de chaque chemin.
 * @returns La condition, ou `undefined` sans filtre (accepté par `.where()`).
 * @throws {@link ListQueryConfigError} Si un chemin n'a pas de colonne dans `options.columns`.
 * @example
 * ```ts
 * const criteria = parseListQuery(todoListQuery, request);
 * const rows = await db.select().from(todos).where(toDrizzleWhere(criteria.where, todoSql));
 * ```
 * @since 0.6.0
 */
export function toDrizzleWhere(
  where: CriteriaNode | undefined,
  options: IDrizzleCriteriaOptions,
): SQL | undefined {
  return where === undefined ? undefined : nodeToSql(where, options);
}
