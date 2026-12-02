import type { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { QueryClient, type QueryClientConfig } from "@tanstack/react-query";

import { shouldRetryApiError } from "../should-retry-api-error";

/**
 * Erreur reçue par une requête ou une mutation quand le client HTTP utilise
 * `installApiErrorInterceptor` : une erreur d'API typée, ou une erreur réseau.
 *
 * À déclarer comme erreur par défaut de TanStack Query pour typer `error` partout :
 * `declare module "@tanstack/react-query" { interface Register { defaultError: ApiQueryError } }`.
 *
 * @example
 * ```ts
 * const { error } = useQuery<IBook[], ApiQueryError>({ queryKey: ["books"], queryFn });
 * ```
 * @since 0.3.0
 */
export type ApiQueryError = ApiRequestError | Error;

/**
 * Crée le `QueryClient` de l'application avec une politique de nouvel essai adaptée au format
 * d'erreur d'API ({@link shouldRetryApiError} : pas de nouvel essai pour une erreur 4xx).
 *
 * À utiliser à la place de `new QueryClient()`. Les options fournies sont prioritaires, y
 * compris `defaultOptions.queries.retry`. Les mutations gardent le comportement de TanStack
 * Query (aucun nouvel essai).
 *
 * @param config - Configuration de TanStack Query (cache, options par défaut…).
 * @returns Le client.
 * @example
 * ```tsx
 * const queryClient = createApiQueryClient({ defaultOptions: { queries: { staleTime: 30_000 } } });
 * <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
 * ```
 * @since 0.3.0
 */
export function createApiQueryClient(config: QueryClientConfig = {}): QueryClient {
  return new QueryClient({
    ...config,
    defaultOptions: {
      ...config.defaultOptions,
      queries: { retry: shouldRetryApiError, ...config.defaultOptions?.queries },
    },
  });
}
