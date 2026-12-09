/**
 * Sous-chemin `@etiennea20/adr-misc/drizzle` (exige `drizzle-orm` ≥ 0.40 et `zod` ≥ 4) :
 * traduction des critères de liste (`@etiennea20/adr-misc/criteria`) en conditions et tris
 * Drizzle, pour SQLite et PostgreSQL.
 *
 * @packageDocumentation
 * @module drizzle
 */

export * from "./drizzle-dialect";
export type * from "./drizzle-criteria-options";
export * from "./to-drizzle-order-by";
export * from "./to-drizzle-where";
