import type { UseMutationResult } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import type { HttpMutationUrl, IUseHttpMutationOptions } from "../http-mutation-types";
import { useHttpMutation } from "../use-http-mutation";

/**
 * Supprime une ressource (`DELETE`) avec l'instance Axios du `HttpProvider` et TanStack Query :
 * état d'envoi, erreur au format d'API (`409 CONFLICT` d'un livre encore emprunté, par
 * exemple), rafraîchissement de la collection.
 *
 * À utiliser derrière une confirmation (`useCrudDisclosure().openDelete`). L'URL est le plus
 * souvent une fonction de l'identifiant passé à `mutate`.
 *
 * @typeParam TResult - Corps de la réponse (souvent vide).
 * @typeParam TVariables - Variables passées à `mutate` (l'identifiant, le plus souvent).
 * @param url - URL de la ressource, ou fonction des variables.
 * @param options - Voir {@link IUseHttpMutationOptions}.
 * @returns Le résultat de `useMutation`.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const deleteBook = useHttpDelete((id: string) => `/livres/${id}`);
 * <Button color="error" loading={deleteBook.isPending} onClick={() => deleteBook.mutate(book.id)}>
 *   Supprimer
 * </Button>;
 * ```
 * @since 0.3.0
 */
export function useHttpDelete<TResult = unknown, TVariables = void>(
  url: HttpMutationUrl<TVariables>,
  options: IUseHttpMutationOptions<TResult, TVariables> = {},
): UseMutationResult<TResult, ApiQueryError, TVariables> {
  return useHttpMutation("delete", url, options);
}
