import { isApiRequestError } from "@etiennea20/adr-misc/contract";
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { describe, expect, it } from "vitest";

import { createApiHttpClient } from "./create-api-http-client";

/**
 * Adaptateur Axios de test qui répond avec ce statut et ce corps.
 *
 * @param status - Statut HTTP.
 * @param data - Corps de la réponse.
 * @returns L'adaptateur.
 */
function respond(status: number, data: unknown) {
  return (config: InternalAxiosRequestConfig) => {
    const response = { status, statusText: "", data, headers: new AxiosHeaders(), config };
    if (status < 400) return Promise.resolve(response);
    return Promise.reject(
      new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response),
    );
  };
}

describe("createApiHttpClient", () => {
  it("applique la configuration Axios", async () => {
    const api = createApiHttpClient({ baseURL: "/api", adapter: respond(200, { id: 1 }) });
    const response = await api.get<{ id: number }>("/books/1");
    expect(response.data).toEqual({ id: 1 });
    expect(response.config.baseURL).toBe("/api");
  });

  it("rejette les réponses d'erreur avec une ApiRequestError", async () => {
    const problem = { type: "about:blank", title: "Introuvable", status: 404, code: "NOT_FOUND" };
    const api = createApiHttpClient({ adapter: respond(404, problem) });
    const error: unknown = await api.get("/books/1").catch((caught: unknown) => caught);
    expect(isApiRequestError(error) && error.code).toBe("NOT_FOUND");
  });

  it("fonctionne sans configuration", () => {
    expect(createApiHttpClient().defaults.baseURL).toBeUndefined();
  });
});
