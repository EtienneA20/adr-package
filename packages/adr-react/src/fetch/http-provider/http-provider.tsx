import type { AxiosInstance } from "axios";
import type { ReactElement, ReactNode } from "react";

import { HttpContext } from "../http-context";

/**
 * Props de {@link HttpProvider}.
 *
 * @example
 * ```tsx
 * const props: IHttpProviderProps = { client: api, children: <App /> };
 * ```
 * @since 0.3.0
 */
export interface IHttpProviderProps {
  /** Instance Axios de l'application (`baseURL`, jeton, intercepteurs). */
  client: AxiosInstance;
  /** Application, ou partie de l'application, qui appelle l'API. */
  children: ReactNode;
}

/**
 * Fournit l'instance Axios aux hooks `useHttp*` (`useHttpGet`, `useHttpGetList`,
 * `useHttpPost`, `useHttpCrud`…).
 *
 * À poser une fois à la racine, sous le `QueryClientProvider` de TanStack Query (créé avec
 * `createApiQueryClient`). Les hooks convertissent eux-mêmes les erreurs en `ApiRequestError` :
 * aucun intercepteur n'est nécessaire. Deux API différentes : deux providers imbriqués, le plus
 * proche l'emporte.
 *
 * @param props - Voir {@link IHttpProviderProps}.
 * @returns Le contexte autour de `children`.
 * @example
 * ```tsx
 * const api = axios.create({ baseURL: "/api" });
 * const queryClient = createApiQueryClient();
 *
 * <QueryClientProvider client={queryClient}>
 *   <HttpProvider client={api}>
 *     <App />
 *   </HttpProvider>
 * </QueryClientProvider>;
 * ```
 * @since 0.3.0
 */
export function HttpProvider(props: IHttpProviderProps): ReactElement {
  return <HttpContext.Provider value={props.client}>{props.children}</HttpContext.Provider>;
}
