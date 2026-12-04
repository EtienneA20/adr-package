import { isApiRequestError } from "@etiennea20/adr-misc/contract";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";

import { toApiRequestError } from "./to-api-request-error";

/**
 * Crée une erreur Axios avec réponse.
 *
 * @param status - Statut HTTP.
 * @param data - Corps de la réponse.
 * @param headers - En-têtes de la réponse.
 * @returns L'erreur Axios.
 */
function axiosError(
  status: number,
  data: unknown,
  headers: Record<string, string> = {},
): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = {
    status,
    statusText: "",
    data,
    headers: new AxiosHeaders(headers),
    config,
  } as AxiosResponse;
  return new AxiosError("Request failed", "ERR_BAD_REQUEST", config, {}, response);
}

const problem = {
  type: "about:blank",
  title: "Requête invalide",
  status: 400,
  code: "VALIDATION_FAILED",
  errors: [{ path: "title", message: "Champ requis" }],
};

describe("toApiRequestError", () => {
  it("convertit une réponse d'erreur JSON en ApiRequestError, avec la cause", async () => {
    const original = axiosError(400, problem, { "x-request-id": "req-7" });
    const error = await toApiRequestError(original);
    expect(isApiRequestError(error)).toBe(true);
    if (!isApiRequestError(error)) return;
    expect(error.code).toBe("VALIDATION_FAILED");
    expect(error.issues).toEqual(problem.errors);
    expect(error.requestId).toBe("req-7");
    expect(error.cause).toBe(original);
  });

  it("décode un corps texte, Blob ou ArrayBuffer", async () => {
    const json = JSON.stringify(problem);
    const bodies = [json, new Blob([json]), new TextEncoder().encode(json).buffer];
    for (const body of bodies) {
      const error = await toApiRequestError(axiosError(400, body));
      expect(isApiRequestError(error) && error.code).toBe("VALIDATION_FAILED");
    }
  });

  it("construit une erreur générique pour un corps qui n'est pas du JSON", async () => {
    const error = await toApiRequestError(axiosError(502, "<html>Bad Gateway</html>"));
    expect(isApiRequestError(error) && error.code).toBe("INTERNAL_ERROR");
    expect(isApiRequestError(error) && error.requestId).toBeUndefined();
  });

  it("ignore un en-tête de corrélation vide", async () => {
    const error = await toApiRequestError(axiosError(404, undefined, { "x-request-id": "" }));
    expect(isApiRequestError(error) && error.code).toBe("NOT_FOUND");
    expect(isApiRequestError(error) && error.requestId).toBeUndefined();
  });

  it("renvoie telle quelle une erreur sans réponse ou non Axios", async () => {
    const network = new AxiosError("Network Error", "ERR_NETWORK");
    await expect(toApiRequestError(network)).resolves.toBe(network);
    const other = new Error("bug");
    await expect(toApiRequestError(other)).resolves.toBe(other);
  });
});
