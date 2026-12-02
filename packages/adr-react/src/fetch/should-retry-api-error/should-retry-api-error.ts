import { isApiRequestError } from "@etiennea20/adr-misc/contract";

/** Nombre maximal de nouvelles tentatives d'une requête en échec. */
const MAX_RETRIES = 3;

/** Statuts 4xx temporaires, qui méritent un nouvel essai (délai dépassé, trop de requêtes). */
const RETRYABLE_CLIENT_STATUSES: readonly number[] = [408, 429];

/**
 * Indique si TanStack Query doit retenter une requête en échec : jamais pour une erreur du
 * client (4xx d'une `ApiRequestError`, sauf 408 et 429), qui échouerait à l'identique ; jusqu'à
 * trois fois pour une erreur serveur (5xx) ou réseau.
 *
 * À passer à l'option `retry` d'une requête, ou à toutes via {@link createApiQueryClient}.
 *
 * @param failureCount - Nombre d'échecs déjà subis (fourni par TanStack Query).
 * @param error - Erreur du dernier essai.
 * @returns `true` s'il faut retenter.
 * @example
 * ```ts
 * useQuery({ queryKey: ["books"], queryFn: fetchBooks, retry: shouldRetryApiError });
 * ```
 * @since 0.3.0
 */
export function shouldRetryApiError(failureCount: number, error: unknown): boolean {
  if (
    isApiRequestError(error) &&
    error.status < 500 &&
    !RETRYABLE_CLIENT_STATUSES.includes(error.status)
  ) {
    return false;
  }
  return failureCount < MAX_RETRIES;
}
