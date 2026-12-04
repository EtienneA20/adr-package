import { isApiRequestError } from "@etiennea20/adr-misc/contract";
import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { describe, expect, it } from "vitest";

import { installApiErrorInterceptor } from "./install-api-error-interceptor";

/**
 * Crée une instance Axios dont l'adaptateur répond toujours avec ce statut et ce corps.
 *
 * @param status - Statut HTTP de la réponse.
 * @param data - Corps de la réponse.
 * @returns L'instance.
 */
function fakeApi(status: number, data: unknown): ReturnType<typeof axios.create> {
  return axios.create({
    adapter: (config: InternalAxiosRequestConfig) => {
      const response = { status, statusText: "", data, headers: new AxiosHeaders(), config };
      if (status < 400) return Promise.resolve(response);
      return Promise.reject(
        new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response),
      );
    },
  });
}

describe("installApiErrorInterceptor", () => {
  it("rejette les réponses d'erreur avec une ApiRequestError", async () => {
    const api = fakeApi(404, {
      type: "about:blank",
      title: "Introuvable",
      status: 404,
      code: "NOT_FOUND",
    });
    installApiErrorInterceptor(api);
    const error: unknown = await api.get("/books/1").catch((caught: unknown) => caught);
    expect(isApiRequestError(error) && error.code).toBe("NOT_FOUND");
  });

  it("laisse passer les réponses réussies", async () => {
    const api = fakeApi(200, { id: 1 });
    installApiErrorInterceptor(api);
    await expect(api.get("/books/1")).resolves.toMatchObject({ data: { id: 1 } });
  });

  it("garde une erreur Error pour une valeur rejetée qui n'en est pas une", async () => {
    const api = axios.create({ adapter: () => Promise.reject(new Error("réseau")) });
    installApiErrorInterceptor(api);
    await expect(api.get("/")).rejects.toThrow("réseau");
  });

  it("renvoie une fonction qui retire l'intercepteur", async () => {
    const api = fakeApi(500, {});
    const remove = installApiErrorInterceptor(api);
    remove();
    const error: unknown = await api.get("/").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AxiosError);
  });
});
