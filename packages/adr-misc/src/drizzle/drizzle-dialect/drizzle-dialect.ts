/**
 * Base de données ciblée par les adaptateurs Drizzle : elle décide de la traduction des
 * recherches de texte (`ILIKE` en PostgreSQL ; `LIKE` ou `GLOB` en SQLite).
 *
 * @example
 * ```ts
 * EDrizzleDialect.SQLITE; // "sqlite"
 * ```
 * @since 0.6.0
 */
export const EDrizzleDialect = {
  SQLITE: "sqlite",
  POSTGRESQL: "postgresql",
} as const;

/** Valeur possible de {@link EDrizzleDialect}. */
export type EDrizzleDialect = (typeof EDrizzleDialect)[keyof typeof EDrizzleDialect];
