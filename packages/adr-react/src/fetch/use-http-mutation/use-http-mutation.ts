import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { useContext } from "react";

import { HttpNotifierContext, type HttpWriteMethod } from "../../http-shared";
import type { ApiQueryError } from "../create-api-query-client";
import type { HttpMutationUrl, IUseHttpMutationOptions } from "../http-mutation-types";
import { httpQueryKey } from "../http-query-key";
import { httpRequest } from "../http-request";
import { useHttpClient } from "../use-http-client";

/**
 * URL effective d'une écriture.
 *
 * @param url - URL fixe ou calculée.
 * @param variables - Variables de `mutate`.
 * @returns L'URL.
 */
function resolveUrl<TVariables>(url: HttpMutationUrl<TVariables>, variables: TVariables): string {
  return typeof url === "function" ? url(variables) : url;
}

/**
 * Collection touchée par une écriture : l'URL d'un `POST` (création dans la collection),
 * l'URL sans son dernier segment (l'identifiant) sinon.
 *
 * @param url - URL de l'écriture.
 * @param method - Méthode.
 * @returns L'URL de la collection.
 */
function collectionOf(url: string, method: HttpWriteMethod): string {
  if (method === "post") return url;
  const [path = ""] = url.split("?");
  // Boucle plutôt que `replace(/\/+$/, "")`, quadratique sur une longue suite de `/` suivie
  // d'un autre caractère (ReDoS).
  let end = path.length;
  while (end > 0 && path.charAt(end - 1) === "/") {
    end -= 1;
  }
  const cut = path.lastIndexOf("/", end - 1);
  return cut > 0 ? path.slice(0, cut) : path;
}

/**
 * Écriture HTTP commune à `useHttpPost`, `useHttpPut`, `useHttpPatch` et `useHttpDelete` :
 * requête avec l'instance du `HttpProvider`, erreur convertie en `ApiRequestError`, puis
 * rafraîchissement du cache des URLs concernées avant `onSuccess`. Le résultat est transmis à la
 * snackbar HTTP (`HttpSnackbarProvider`) s'il y en a une, sauf avec `snackbar: false`.
 *
 * @param method - Méthode HTTP.
 * @param url - URL fixe ou calculée à partir des variables.
 * @param options - Options de l'écriture.
 * @returns Le résultat de `useMutation`.
 * @internal
 */
export function useHttpMutation<TResult, TVariables>(
  method: HttpWriteMethod,
  url: HttpMutationUrl<TVariables>,
  options: IUseHttpMutationOptions<TResult, TVariables>,
): UseMutationResult<TResult, ApiQueryError, TVariables> {
  const client = useHttpClient();
  const queryClient = useQueryClient();
  const { body, invalidate, parse, snackbar, onSuccess, onError, ...mutationOptions } = options;
  const notifier = useContext(HttpNotifierContext);
  const notify = snackbar === false ? undefined : notifier;
  const bodyOf = body ?? ((variables: TVariables) => (method === "delete" ? undefined : variables));

  return useMutation({
    ...mutationOptions,
    mutationFn: async (variables: TVariables) => {
      const target = resolveUrl(url, variables);
      let status = 0;
      let data: unknown;
      const result = await httpRequest(async () => {
        const response = await client.request<unknown>({
          method,
          url: target,
          data: bodyOf(variables),
        });
        ({ status, data } = response);
        return response;
      }, parse);
      notify?.({ ok: true, method, url: target, status, data });
      return result;
    },
    // Dans `onError` et non dans `mutationFn` : une seule fois, après la dernière tentative.
    onError: (...args) => {
      notify?.({ ok: false, method, url: resolveUrl(url, args[1]), error: args[0] });
      return onError?.(...args);
    },
    onSuccess: async (...args) => {
      const targets = invalidate ?? [collectionOf(resolveUrl(url, args[1]), method)];
      if (targets !== false) {
        await Promise.all(
          targets.map((target) =>
            queryClient.invalidateQueries({ queryKey: httpQueryKey(target) }),
          ),
        );
      }
      await onSuccess?.(...args);
    },
  });
}
