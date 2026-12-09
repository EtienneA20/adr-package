import { describe, expect, it } from "vitest";

import { ApiRequestError, EApiErrorCode, isApiRequestError } from "../../contract";
import { createApiError } from "./create-api-error";

describe("createApiError", () => {
  it("crée une ApiRequestError au format du contrat", () => {
    const error = createApiError(409, EApiErrorCode.CONFLICT, "Ce titre existe déjà.", {
      detail: "« Dune » est déjà au catalogue.",
      errors: [{ path: "title", message: "Ce titre existe déjà." }],
    });
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(isApiRequestError(error)).toBe(true);
    expect(error.problem).toEqual({
      type: "about:blank",
      title: "Ce titre existe déjà.",
      status: 409,
      code: "CONFLICT",
      detail: "« Dune » est déjà au catalogue.",
      errors: [{ path: "title", message: "Ce titre existe déjà." }],
    });
    expect(error.message).toBe("« Dune » est déjà au catalogue.");
  });

  it("omet les options absentes et accepte un type de problème", () => {
    expect(createApiError(403, "FORBIDDEN", "Accès refusé").problem).toEqual({
      type: "about:blank",
      title: "Accès refusé",
      status: 403,
      code: "FORBIDDEN",
    });
    expect(
      createApiError(422, "RULE", "Règle", { type: "https://exemple.fr/regle" }).problem.type,
    ).toBe("https://exemple.fr/regle");
  });

  it("refuse un statut qui n'est pas une erreur", () => {
    expect(() => createApiError(200, "OK", "Succès")).toThrow(RangeError);
    expect(() => createApiError(600, "X", "Hors bornes")).toThrow(RangeError);
    expect(() => createApiError(404.5, "X", "Décimal")).toThrow("Statut d'erreur invalide : 404.5");
  });
});
