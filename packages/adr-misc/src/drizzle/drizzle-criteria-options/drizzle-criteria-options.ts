import type { SQLWrapper } from "drizzle-orm";

import type { EDrizzleDialect } from "../drizzle-dialect";

/**
 * Configuration Drizzle d'une liste, partagée par `toDrizzleWhere` et `toDrizzleOrderBy` :
 * la base ciblée et l'expression SQL de chaque chemin de colonne des critères.
 *
 * Les chemins sont ceux des critères (nom du champ, ou colonne déclarée par `columns` de
 * `parseListQuery` / `toListCriteria`) ; une colonne de relation (`project.name`) pointe vers la
 * colonne de la table jointe. Une colonne Drizzle applique sa conversion de valeurs (dates en
 * entier, JSON…) ; une expression SQL reçoit la valeur telle quelle.
 *
 * @example
 * ```ts
 * const todoSql: IDrizzleCriteriaOptions = {
 *   dialect: "sqlite",
 *   columns: { title: todos.title, dueDate: todos.dueDate, "project.name": projects.name },
 * };
 * ```
 * @since 0.6.0
 */
export interface IDrizzleCriteriaOptions {
  /** Base ciblée (traduction des recherches de texte). */
  readonly dialect: EDrizzleDialect;
  /** Colonne Drizzle ou expression SQL de chaque chemin filtrable ou triable. */
  readonly columns: Readonly<Record<string, SQLWrapper>>;
}
