import { toError } from "@etiennea20/adr-misc";
import {
  type QueryFunctionContext,
  type QueryKey,
  useQuery,
  type UseQueryOptions,
  type UseQueryResult,
} from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import { toApiRequestError } from "../to-api-request-error";

/**
 * `useQuery` de TanStack Query dont l'erreur est une `ApiRequestError` : une réponse d'erreur
 * d'Axios levée par `queryFn` est convertie au format d'erreur d'API (titre, problèmes par champ,
 * `requestId`), prête pour `ApiErrorAlert` ou `AsyncContent`.
 *
 * À utiliser pour une requête qui ne passe pas par les hooks `useHttp*` (client généré, autre
 * instance, appel combinant plusieurs requêtes). Pour un simple `GET`, `useHttpGet` est plus court.
 *
 * @typeParam TData - Donnée renvoyée.
 * @typeParam TQueryKey - Clé de la requête.
 * @param options - Options de `useQuery`.
 * @returns Le résultat de `useQuery`, erreur typée.
 * @throws {@link ApiRequestError} Jamais à l'appel : l'erreur convertie est rejetée vers TanStack
 * Query, qui l'expose dans `error`.
 * @example
 * ```tsx
 * const stats = useApiQuery({
 *   queryKey: ["statistiques", year],
 *   queryFn: ({ signal }) => api.get(`/stats/${year}`, { signal }).then((r) => r.data),
 * });
 * <AsyncContent isLoading={stats.isPending} error={stats.error}>…</AsyncContent>;
 * ```
 * @since 0.3.0
 */
export function useApiQuery<TData, TQueryKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TData, ApiQueryError, TData, TQueryKey>,
): UseQueryResult<TData, ApiQueryError> {
  const { queryFn } = options;
  return useQuery({
    ...options,
    queryFn:
      typeof queryFn === "function"
        ? async (context: QueryFunctionContext<TQueryKey>) => {
            try {
              return await queryFn(context);
            } catch (error) {
              throw toError(await toApiRequestError(error));
            }
          }
        : queryFn,
  });
}
