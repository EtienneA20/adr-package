import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import { httpQueryKey } from "../http-query-key";
import { httpRequest } from "../http-request";
import { useHttpClient } from "../use-http-client";

/**
 * Options de {@link useHttpGet} : celles de `useQuery` (sauf la clé et la fonction), et la
 * requête.
 *
 * @typeParam T - Donnée renvoyée.
 * @example
 * ```ts
 * const options: IUseHttpGetOptions<IBook> = { params: { expand: "auteur" }, staleTime: 60_000 };
 * ```
 * @since 0.3.0
 */
export interface IUseHttpGetOptions<T> extends Omit<
  UseQueryOptions<T, ApiQueryError, T>,
  "queryKey" | "queryFn"
> {
  /** Paramètres d'URL. */
  params?: Record<string, unknown> | undefined;
  /** Valide le corps de la réponse (par exemple `bookSchema.parse`). Par défaut : accepté tel quel. */
  parse?: ((data: unknown) => T) | undefined;
}

/**
 * Lit une ressource (`GET`) avec l'instance Axios du `HttpProvider` et le cache de TanStack
 * Query : chargement, erreur au format d'API, nouvelles tentatives, rafraîchissement après une
 * écriture faite par `useHttpPost` et ses variantes sur la même ressource.
 *
 * À utiliser pour la fiche d'une entité ou une donnée de référence. Une URL `null` ou
 * `undefined` met la requête en attente (identifiant pas encore connu). Pour une liste
 * paginée, `useHttpGetList`.
 *
 * @typeParam T - Donnée renvoyée.
 * @param url - URL relative à la `baseURL` de l'instance, ou `null` pour attendre.
 * @param options - Voir {@link IUseHttpGetOptions}.
 * @returns Le résultat de `useQuery`, erreur typée.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const book = useHttpGet<IBook>(`/livres/${bookId}`);
 * <AsyncContent isLoading={book.isPending} error={book.error}>
 *   {book.data && <BookSheet book={book.data} />}
 * </AsyncContent>;
 * ```
 * @since 0.3.0
 */
export function useHttpGet<T>(
  url: string | null | undefined,
  options: IUseHttpGetOptions<T> = {},
): UseQueryResult<T, ApiQueryError> {
  const client = useHttpClient();
  const { params, parse, ...queryOptions } = options;
  return useQuery({
    ...queryOptions,
    ...(url ? {} : { enabled: false }),
    queryKey: httpQueryKey(url ?? "", params),
    queryFn: ({ signal }) => httpRequest(() => client.get(url ?? "", { params, signal }), parse),
  });
}
