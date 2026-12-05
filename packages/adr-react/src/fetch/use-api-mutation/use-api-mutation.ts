import { toError } from "@etiennea20/adr-misc";
import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import { toApiRequestError } from "../to-api-request-error";

/**
 * `useMutation` de TanStack Query dont l'erreur est une `ApiRequestError` : une réponse
 * d'erreur d'Axios levée par `mutationFn` est convertie au format d'erreur d'API, prête pour
 * `RHFForm` (problèmes posés sur les champs) ou `ApiErrorAlert`.
 *
 * À utiliser pour une écriture qui ne passe pas par `useHttpPost` et ses variantes (client
 * généré, plusieurs requêtes enchaînées).
 *
 * @typeParam TData - Donnée renvoyée.
 * @typeParam TVariables - Variables passées à `mutate`.
 * @typeParam TContext - Contexte de `onMutate`.
 * @param options - Options de `useMutation`.
 * @returns Le résultat de `useMutation`, erreur typée.
 * @throws {@link ApiRequestError} Jamais à l'appel : l'erreur convertie est rejetée vers TanStack
 * Query, qui l'expose dans `error`.
 * @example
 * ```tsx
 * const borrow = useApiMutation({
 *   mutationFn: (bookId: string) => api.post("/prets", { bookId }).then((r) => r.data),
 * });
 * <Button loading={borrow.isPending} onClick={() => borrow.mutate(book.id)}>Emprunter</Button>;
 * ```
 * @since 0.3.0
 */
export function useApiMutation<TData, TVariables = void, TContext = unknown>(
  options: UseMutationOptions<TData, ApiQueryError, TVariables, TContext>,
): UseMutationResult<TData, ApiQueryError, TVariables, TContext> {
  const { mutationFn } = options;
  return useMutation({
    ...options,
    mutationFn: mutationFn
      ? async (variables: TVariables, context) => {
          try {
            return await mutationFn(variables, context);
          } catch (error) {
            throw toError(await toApiRequestError(error));
          }
        }
      : undefined,
  });
}
