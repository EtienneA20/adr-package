/**
 * Sous-chemin `@etiennea20/adr-misc/permissions` (aucune dépendance) : règles de permission
 * sérialisables et leur évaluation, partagées entre le back (adr-nest) et le front (adr-react).
 *
 * @packageDocumentation
 * @module permissions
 */

export * from "./can-perform";
export * from "./evaluate-permissions";
export type * from "./permission-rule";
