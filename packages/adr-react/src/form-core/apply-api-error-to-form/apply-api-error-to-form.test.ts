import { type ApiError, ApiRequestError } from "@etiennea20/adr-misc/contract";
import { describe, expect, it, vi } from "vitest";

import { applyApiErrorToForm, SERVER_ERROR_KEY } from "./apply-api-error-to-form";

const base: ApiError = {
  type: "about:blank",
  title: "Requête invalide",
  status: 400,
  code: "VALIDATION_FAILED",
};

/**
 * Crée une erreur d'API.
 *
 * @param problem - Membres à surcharger.
 * @returns L'erreur.
 */
function apiError(problem: Partial<ApiError>): ApiRequestError {
  return new ApiRequestError({ ...base, ...problem });
}

describe("applyApiErrorToForm", () => {
  it("pose chaque problème sur son champ et donne le focus au premier", () => {
    const setError = vi.fn();
    const error = apiError({
      errors: [
        { path: "title", message: "Le titre est obligatoire.", code: "too_small" },
        { path: "items.0.label", message: "Libellé requis" },
      ],
    });
    expect(applyApiErrorToForm(error, setError)).toBe(true);
    expect(setError).toHaveBeenCalledTimes(2);
    expect(setError).toHaveBeenNthCalledWith(
      1,
      "title",
      { type: "too_small", message: "Le titre est obligatoire." },
      { shouldFocus: true },
    );
    expect(setError).toHaveBeenNthCalledWith(
      2,
      "items.0.label",
      { type: "server", message: "Libellé requis" },
      { shouldFocus: false },
    );
  });

  it("pose une erreur globale quand l'erreur n'a aucun problème de champ", () => {
    const setError = vi.fn();
    applyApiErrorToForm(
      apiError({ status: 409, code: "CONFLICT", detail: "Déjà emprunté." }),
      setError,
    );
    expect(setError).toHaveBeenCalledWith(SERVER_ERROR_KEY, {
      type: "CONFLICT",
      message: "Déjà emprunté.",
    });
  });

  it("reporte les problèmes sans champ visible dans l'erreur globale", () => {
    const setError = vi.fn();
    const error = apiError({
      errors: [
        { path: "title", message: "Titre requis" },
        { path: "", message: "Le livre existe déjà." },
        { path: "internalCode", message: "Code invalide" },
      ],
    });
    applyApiErrorToForm(error, setError, { fields: ["title"] });
    expect(setError).toHaveBeenCalledWith("title", expect.anything(), expect.anything());
    expect(setError).toHaveBeenCalledWith(SERVER_ERROR_KEY, {
      type: "VALIDATION_FAILED",
      message: "Requête invalide\nLe livre existe déjà.\ninternalCode : Code invalide",
    });
  });

  it("joint l'identifiant de corrélation à l'erreur globale", () => {
    const setError = vi.fn();
    applyApiErrorToForm(apiError({ status: 409, code: "CONFLICT", requestId: "req-9" }), setError);
    expect(setError).toHaveBeenCalledWith(SERVER_ERROR_KEY, {
      type: "CONFLICT",
      message: "Requête invalide",
      types: { requestId: "req-9" },
    });
  });

  it("ne donne pas le focus si shouldFocus vaut false", () => {
    const setError = vi.fn();
    applyApiErrorToForm(apiError({ errors: [{ path: "title", message: "x" }] }), setError, {
      shouldFocus: false,
    });
    expect(setError).toHaveBeenCalledWith("title", expect.anything(), { shouldFocus: false });
  });

  it("ignore une erreur qui n'est pas une erreur d'API", () => {
    const setError = vi.fn();
    expect(applyApiErrorToForm(new Error("réseau"), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});
