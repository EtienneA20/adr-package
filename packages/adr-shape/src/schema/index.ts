/**
 * Sous-chemin `@etiennea20/adr-shape/schema` (exige `zod` ≥ 4) : schémas, validation et
 * migrations des documents, pour relire sans risque un JSON venu d'un fichier, d'un stockage
 * ou du réseau.
 *
 * @packageDocumentation
 * @module schema
 */

export * from "./command-schema";
export * from "./dimension-schema";
export { shapeDocumentSchema } from "./document-schema";
export * from "./geometry-schemas";
export * from "./history-schema";
export * from "./material-schema";
export * from "./migration";
export * from "./parse-shape-document";
export { partSchema } from "./part-schema";
export * from "./reference-image-schema";
export * from "./volume-schema";
