import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import type { ReactElement, ReactNode } from "react";

import { HttpProvider } from "../http-provider";

/**
 * Requête reçue par le faux serveur.
 *
 * @internal
 */
export interface ITestRequest {
  method: string;
  url: string;
  params: unknown;
  data: unknown;
}

/**
 * Réponse du faux serveur.
 *
 * @internal
 */
export interface ITestResponse {
  status?: number;
  data?: unknown;
  headers?: Record<string, string>;
}

/**
 * Banc de test des hooks `useHttp*`.
 *
 * @internal
 */
export interface ITestHttp {
  /** Enveloppe de `renderHook` : TanStack Query et `HttpProvider`. */
  wrapper: (props: { children: ReactNode }) => ReactElement;
  /** Instance Axios branchée sur le faux serveur. */
  client: AxiosInstance;
  /** Client TanStack Query (sans nouvelle tentative). */
  queryClient: QueryClient;
  /** Requêtes reçues, dans l'ordre. */
  requests: ITestRequest[];
}

/**
 * Crée une instance Axios dont l'adaptateur répond avec `handler` (pas de réseau), et
 * l'enveloppe des providers. Un statut ≥ 400 est rejeté comme le ferait Axios.
 *
 * @param handler - Réponse du faux serveur à chaque requête.
 * @returns Le banc de test.
 * @internal
 */
export function createTestHttp(handler: (request: ITestRequest) => ITestResponse): ITestHttp {
  const requests: ITestRequest[] = [];
  const client = axios.create({
    baseURL: "https://api.bibliotheque.test",
    adapter: (config: InternalAxiosRequestConfig) => {
      const data: unknown = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
      const params: unknown = config.params;
      const request = { method: config.method ?? "get", url: config.url ?? "", params, data };
      requests.push(request);
      const reply = handler(request);
      const response: AxiosResponse = {
        status: reply.status ?? 200,
        statusText: "",
        data: reply.data,
        headers: new AxiosHeaders(reply.headers ?? {}),
        config,
      };
      if (response.status < 400) return Promise.resolve(response);
      return Promise.reject(
        new AxiosError("Échec", AxiosError.ERR_BAD_REQUEST, config, undefined, response),
      );
    },
  });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function wrapper(props: { children: ReactNode }): ReactElement {
    return (
      <QueryClientProvider client={queryClient}>
        <HttpProvider client={client}>{props.children}</HttpProvider>
      </QueryClientProvider>
    );
  }
  return { wrapper, client, queryClient, requests };
}
