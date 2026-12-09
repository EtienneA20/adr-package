/**
 * Sous-chemin `@etiennea20/adr-react/fetch` (exige `axios` ≥ 1, `@tanstack/react-query` ≥ 5 et
 * `@etiennea20/adr-misc` ≥ 0.6 avec `zod`) : erreurs d'API typées pour Axios et TanStack Query,
 * et hooks de requête (`useHttpGet`, `useHttpGetList`, `useHttpPost`, `useHttpCrud`,
 * `useHttpCrudMutations`…).
 *
 * @packageDocumentation
 */

export * from "./create-api-http-client";
export * from "./create-api-query-client";
export * from "./download-file";
export type * from "./http-mutation-types";
export * from "./http-provider";
export * from "./http-query-key";
export * from "./install-api-error-interceptor";
export * from "./should-retry-api-error";
export * from "./to-api-request-error";
export * from "./use-api-mutation";
export * from "./use-api-query";
export * from "./use-http-client";
export * from "./use-http-crud";
export * from "./use-http-crud-mutations";
export * from "./use-http-delete";
export * from "./use-http-download";
export * from "./use-http-get";
export * from "./use-http-get-list";
export * from "./use-http-patch";
export * from "./use-http-post";
export * from "./use-http-put";
