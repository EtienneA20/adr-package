import axios, { type AxiosInstance, type CreateAxiosDefaults } from "axios";

import { installApiErrorInterceptor } from "../install-api-error-interceptor";

/**
 * Crée le client HTTP Axios d'une application qui appelle une API au format d'erreur du
 * contrat : `axios.create(config)` suivi de {@link installApiErrorInterceptor}, si bien que toute
 * réponse d'erreur est rejetée avec une `ApiRequestError` typée.
 *
 * À utiliser une fois, au démarrage, pour le client passé à `HttpProvider` (ou utilisé
 * directement dans les fonctions de requête). Pour ajouter d'autres intercepteurs
 * (authentification), les poser sur l'instance renvoyée.
 *
 * @param config - Configuration Axios (`baseURL`, `timeout`, `headers`, `withCredentials`…).
 * @returns L'instance Axios, avec l'intercepteur d'erreurs d'API.
 * @example
 * ```tsx
 * const api = createApiHttpClient({ baseURL: "/api", timeout: 10_000 });
 * const queryClient = createApiQueryClient();
 *
 * <QueryClientProvider client={queryClient}>
 *   <HttpProvider client={api}>
 *     <App />
 *   </HttpProvider>
 * </QueryClientProvider>;
 * ```
 * @since 0.4.0
 */
export function createApiHttpClient(config: CreateAxiosDefaults = {}): AxiosInstance {
  const client = axios.create(config);
  installApiErrorInterceptor(client);
  return client;
}
