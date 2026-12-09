import { type ApiRequestError, EApiErrorCode } from "../../contract";
import { createApiError } from "../create-api-error";
import { type ISchemaIssue, toApiErrorIssues } from "../to-api-error-issues";

/**
 * Indique si un problème signale une limite du contrat de liste dépassée.
 *
 * @param issue - Problème du schéma.
 * @returns `true` si `params.code` vaut `QUERY_LIMIT_EXCEEDED`.
 */
function isLimitIssue(issue: ISchemaIssue): boolean {
  const params: unknown = Reflect.get(issue, "params");
  return (
    typeof params === "object" &&
    params !== null &&
    Reflect.get(params, "code") === EApiErrorCode.QUERY_LIMIT_EXCEEDED
  );
}

/**
 * Crée l'erreur 400 d'une requête de liste refusée par son contrat : `QUERY_LIMIT_EXCEEDED` si
 * une limite est dépassée (taille de page, profondeur de filtre…), sinon `INVALID_QUERY`, avec
 * un problème par paramètre.
 *
 * À lever après la validation d'une requête de liste en échec ; `parseListQuery` le fait déjà.
 * Mêmes codes et titres que le décorateur `ListQuery` d'adr-nest.
 *
 * @param issues - Problèmes du schéma de liste (`result.error.issues`).
 * @returns L'erreur, à lever.
 * @example
 * ```ts
 * const result = todoListQuery.schema.safeParse(body);
 * if (!result.success) throw invalidQueryError(result.error.issues);
 * ```
 * @since 0.6.0
 */
export function invalidQueryError(issues: readonly ISchemaIssue[]): ApiRequestError {
  const limit = issues.some(isLimitIssue);
  return createApiError(
    400,
    limit ? EApiErrorCode.QUERY_LIMIT_EXCEEDED : EApiErrorCode.INVALID_QUERY,
    limit ? "Limite de la requête de liste dépassée" : "Paramètres de liste invalides",
    { errors: toApiErrorIssues(issues) },
  );
}
