/**
 * Sous-chemin `@etiennea20/adr-misc/server` (exige `zod` ≥ 4) : routes HTTP à l'API Fetch
 * standard (`Request` / `Response` : Route Handlers Next.js, Hono, Remix, Bun, Deno) au format
 * d'erreur du contrat (RFC 9457) : enveloppe de route (`withApiHandler`), lecture validée du
 * corps et des requêtes de liste, erreurs d'API courantes.
 *
 * @packageDocumentation
 * @module server
 */

export * from "./create-api-error";
export * from "./get-request-id";
export * from "./invalid-query-error";
export * from "./not-found-error";
export * from "./parse-json-body";
export * from "./parse-list-query";
export * from "./to-api-error-issues";
export * from "./to-problem-response";
export * from "./validation-error";
export * from "./with-api-handler";
