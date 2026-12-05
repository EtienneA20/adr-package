import type { UseMutationResult } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import type { HttpMutationUrl, IUseHttpMutationOptions } from "../http-mutation-types";
import { useHttpMutation } from "../use-http-mutation";

/**
 * Crée une ressource (`POST`) avec l'instance Axios du `HttpProvider` et TanStack Query : état d'envoi,
 * erreur au format d'API, rafraîchissement du cache.
 *
 * À utiliser comme `onSubmit` d'un `RHFForm` (`mutateAsync`) : une `ApiRequestError` de validation
 * est posée sur les champs. Après une réussite, la liste de la collection est rafraîchie.
 *
 * @typeParam TResult - Corps de la réponse.
 * @typeParam TBody - Corps envoyé (variables de `mutate`).
 * @param url - URL de la collection (`/livres`), ou fonction des variables.
 * @param options - Voir {@link IUseHttpMutationOptions}.
 * @returns Le résultat de `useMutation` (`mutate`, `mutateAsync`, `isPending`, `error`).
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const createBook = useHttpPost<IBook, ICreateBook>("/livres");
 * <RHFForm form={form} onSubmit={(values) => createBook.mutateAsync(values)}>…</RHFForm>;
 * ```
 * @since 0.3.0
 */
export function useHttpPost<TResult = unknown, TBody = unknown>(
  url: HttpMutationUrl<TBody>,
  options: IUseHttpMutationOptions<TResult, TBody> = {},
): UseMutationResult<TResult, ApiQueryError, TBody> {
  return useHttpMutation("post", url, options);
}
