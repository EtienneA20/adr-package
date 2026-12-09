/**
 * Sous-chemin `@etiennea20/adr-misc/criteria` (exige `zod` ≥ 4, comme `/contract`) : critères de
 * liste neutres vis-à-vis de l'ORM, tirés d'une requête de liste validée (`toListCriteria`),
 * page de résultats (`toPage`) et application en mémoire (`applyCriteriaInMemory`). Utilisé
 * par `@etiennea20/adr-misc/server`, `@etiennea20/adr-misc/drizzle` et `@etiennea20/adr-nest`.
 *
 * @packageDocumentation
 * @module criteria
 */

export * from "./and-criteria";
export * from "./apply-criteria-in-memory";
export type * from "./list-criteria";
export * from "./list-query-config-error";
export * from "./resolve-columns";
export * from "./to-list-criteria";
export * from "./to-page";
