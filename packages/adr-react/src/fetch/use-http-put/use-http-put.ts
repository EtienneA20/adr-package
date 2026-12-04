import type { UseMutationResult } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import type { HttpMutationUrl, IUseHttpMutationOptions } from "../http-mutation-types";
import { useHttpMutation } from "../use-http-mutation";

/**
 * Remplace une ressource (`PUT`) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi,
 * erreur au format d'API, rafraîchissement du cache.
 *
 * À utiliser quand l'API attend la ressource complète ; pour une modification partielle,
 * `useHttpPatch`. Après une réussite, la collection et ses fiches sont rafraîchies.
 *
 * @typeParam TResult - Corps de la réponse.
 * @typeParam TBody - Corps envoyé (variables de `mutate`).
 * @param url - URL de la ressource (`/livres/42`), ou fonction des variables.
 * @param options - Voir {@link IUseHttpMutationOptions}.
 * @returns Le résultat de `useMutation` (`mutate`, `mutateAsync`, `isPending`, `error`).
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const replaceBook = useHttpPut<IBook, IBook>((book) => `/livres/${book.id}`);
 * replaceBook.mutate(book);
 * ```
 * @since 0.3.0
 */
export function useHttpPut<TResult = unknown, TBody = unknown>(
  url: HttpMutationUrl<TBody>,
  options: IUseHttpMutationOptions<TResult, TBody> = {},
): UseMutationResult<TResult, ApiQueryError, TBody> {
  return useHttpMutation("put", url, options);
}
