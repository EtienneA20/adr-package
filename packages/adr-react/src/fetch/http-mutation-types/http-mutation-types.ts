import type { UseMutationOptions } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";

/**
 * URL d'une écriture : fixe, ou calculée à partir des variables de `mutate` (identifiant).
 *
 * @typeParam TVariables - Variables passées à `mutate`.
 * @example
 * ```ts
 * const url: HttpMutationUrl<{ id: string }> = ({ id }) => `/livres/${id}`;
 * ```
 * @since 0.3.0
 */
export type HttpMutationUrl<TVariables> = string | ((variables: TVariables) => string);

/**
 * Options de `useHttpPost`, `useHttpPut`, `useHttpPatch` et `useHttpDelete` : celles de
 * `useMutation` (sauf la fonction), et la requête.
 *
 * @typeParam TResult - Corps de la réponse.
 * @typeParam TVariables - Variables passées à `mutate`.
 * @example
 * ```ts
 * const options: IUseHttpMutationOptions<ILoan, { bookId: string }> = {
 *   invalidate: ["/prets", "/livres"],
 *   onSuccess: (loan) => notify(`Prêt ${loan.id} enregistré`),
 * };
 * ```
 * @since 0.3.0
 */
export interface IUseHttpMutationOptions<TResult, TVariables> extends Omit<
  UseMutationOptions<TResult, ApiQueryError, TVariables>,
  "mutationFn"
> {
  /**
   * Corps envoyé, calculé à partir des variables (par exemple sans l'identifiant déjà dans
   * l'URL). Par défaut : les variables (`POST`, `PUT`, `PATCH`), aucun corps (`DELETE`).
   */
  body?: ((variables: TVariables) => unknown) | undefined;
  /**
   * URLs dont le cache est rafraîchi après une réussite (toutes les requêtes `useHttp*` sous
   * chacune, voir `httpQueryKey`), ou `false`. Par défaut : la collection écrite, c'est-à-dire
   * l'URL d'un `POST`, et l'URL sans son dernier segment pour `PUT`, `PATCH` et `DELETE`
   * (`/livres/42` rafraîchit `/livres` et ses fiches).
   */
  invalidate?: readonly string[] | false | undefined;
  /** Valide le corps de la réponse. Par défaut : accepté tel quel. */
  parse?: ((data: unknown) => TResult) | undefined;
  /**
   * `false` : aucune snackbar pour cette écriture, réussie ou non. Sans effet hors d'un
   * `HttpSnackbarProvider` (`@etiennea20/adr-react/http-snackbar`). Par défaut `true`.
   */
  snackbar?: boolean | undefined;
}
