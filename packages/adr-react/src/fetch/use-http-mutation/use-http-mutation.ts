import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";

import type { ApiQueryError } from "../create-api-query-client";
import type { HttpMutationUrl, IUseHttpMutationOptions } from "../http-mutation-types";
import { httpQueryKey } from "../http-query-key";
import { httpRequest } from "../http-request";
import { useHttpClient } from "../use-http-client";

/**
 * Méthode HTTP d'une écriture.
 *
 * @internal
 */
export type HttpWriteMethod = "post" | "put" | "patch" | "delete";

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
 * rafraîchissement du cache des URLs concernées avant `onSuccess`.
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
  const { body, invalidate, parse, onSuccess, ...mutationOptions } = options;
  const bodyOf = body ?? ((variables: TVariables) => (method === "delete" ? undefined : variables));

  return useMutation({
    ...mutationOptions,
    mutationFn: (variables: TVariables) =>
      httpRequest(
        () => client.request({ method, url: resolveUrl(url, variables), data: bodyOf(variables) }),
        parse,
      ),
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
