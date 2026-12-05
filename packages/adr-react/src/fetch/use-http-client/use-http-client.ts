import type { AxiosInstance } from "axios";
import { useContext } from "react";

import { HttpContext } from "../http-context";

/**
 * Renvoie l'instance Axios du `HttpProvider` englobant.
 *
 * À utiliser pour une requête que les hooks `useHttp*` ne couvrent pas (envoi de fichier avec
 * progression, flux) en gardant la même configuration (`baseURL`, jeton).
 *
 * @returns L'instance Axios.
 * @throws {@link Error} Si aucun `HttpProvider` n'englobe le composant.
 * @example
 * ```tsx
 * const api = useHttpClient();
 * await api.post("/livres/42/couverture", formData, { onUploadProgress });
 * ```
 * @since 0.3.0
 */
export function useHttpClient(): AxiosInstance {
  const client = useContext(HttpContext);
  if (!client) {
    throw new Error(
      "Aucun HttpProvider trouvé : poser <HttpProvider client={api}> à la racine de l'application.",
    );
  }
  return client;
}
