import { type ApiRequestError, EApiErrorCode } from "../../contract";
import { createApiError } from "../create-api-error";
import { type ISchemaIssue, toApiErrorIssues } from "../to-api-error-issues";

/**
 * Crée l'erreur 400 `VALIDATION_FAILED` (« Données invalides ») d'un corps de requête refusé
 * par son schéma, avec un problème par champ.
 *
 * À lever après un `safeParse` en échec ; `parseJsonBody` le fait déjà. Même statut, code et
 * titre que `ValidationException` d'adr-nest : le front traite les deux à l'identique.
 *
 * @param issues - Problèmes du schéma (`result.error.issues`).
 * @returns L'erreur, à lever.
 * @example
 * ```ts
 * const result = createTodoSchema.safeParse(body);
 * if (!result.success) throw validationError(result.error.issues);
 * ```
 * @since 0.6.0
 */
export function validationError(issues: readonly ISchemaIssue[]): ApiRequestError {
  return createApiError(400, EApiErrorCode.VALIDATION_FAILED, "Données invalides", {
    errors: toApiErrorIssues(issues),
  });
}
