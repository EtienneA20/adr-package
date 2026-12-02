import { ApiRequestError } from "@etiennea20/adr-misc/contract";
import { describe, expect, it } from "vitest";

import { shouldRetryApiError } from "./should-retry-api-error";

/**
 * Crée une erreur d'API d'un statut donné.
 *
 * @param status - Statut HTTP.
 * @returns L'erreur.
 */
function withStatus(status: number): ApiRequestError {
  return new ApiRequestError({ type: "about:blank", title: "x", status, code: "X" });
}

describe("shouldRetryApiError", () => {
  it.each([400, 401, 403, 404, 409, 422])("ne retente jamais une erreur %i", (status) => {
    expect(shouldRetryApiError(0, withStatus(status))).toBe(false);
  });

  it.each([408, 429, 500, 503])("retente une erreur %i jusqu'à trois fois", (status) => {
    expect(shouldRetryApiError(0, withStatus(status))).toBe(true);
    expect(shouldRetryApiError(2, withStatus(status))).toBe(true);
    expect(shouldRetryApiError(3, withStatus(status))).toBe(false);
  });

  it("retente une erreur réseau jusqu'à trois fois", () => {
    expect(shouldRetryApiError(1, new Error("Network Error"))).toBe(true);
    expect(shouldRetryApiError(3, new Error("Network Error"))).toBe(false);
  });
});
