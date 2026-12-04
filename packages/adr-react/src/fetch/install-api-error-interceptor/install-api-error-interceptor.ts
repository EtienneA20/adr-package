import { toError } from "@etiennea20/adr-misc";
import type { AxiosInstance } from "axios";

import { toApiRequestError } from "../to-api-request-error";

/**
 * Ajoute à une instance Axios un intercepteur de réponse qui rejette toute réponse d'erreur
 * avec une `ApiRequestError` typée (voir {@link toApiRequestError}).
 *
 * À appeler une fois à la création du client HTTP de l'application : les `useQuery`,
 * `useMutation` et soumissions de formulaire reçoivent alors des erreurs au format d'erreur
 * d'API (statut, code stable, problèmes par champ, `requestId`). Les erreurs sans réponse
 * (réseau, annulation) restent des erreurs Axios.
 *
 * @param instance - Instance Axios de l'application.
 * @returns Une fonction qui retire l'intercepteur.
 * @example
 * ```ts
 * export const api = axios.create({ baseURL: "/api" });
 * installApiErrorInterceptor(api);
 * ```
 * @since 0.3.0
 */
export function installApiErrorInterceptor(instance: AxiosInstance): () => void {
  // L'installation ne lève rien : seul l'intercepteur rejette, avec l'erreur convertie.
  const id = instance.interceptors.response.use(undefined, (error: unknown) =>
    toApiRequestError(error).then((converted) => Promise.reject(toError(converted))),
  );
  return () => {
    instance.interceptors.response.eject(id);
  };
}
