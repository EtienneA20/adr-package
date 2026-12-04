import { describe, expect, it } from "vitest";

import { apiErrorSchema } from "../api-error";
import { REQUEST_ID_HEADER, toApiError } from "./to-api-error";

const body = {
  type: "about:blank",
  title: "Requête invalide",
  status: 400,
  code: "VALIDATION_FAILED",
  errors: [{ path: "title", message: "Champ requis" }],
};

describe("toApiError", () => {
  it("renvoie un corps conforme tel quel", () => {
    expect(
      toApiError({ ...body, requestId: "req-body" }, { status: 400, requestId: "req-h" }),
    ).toEqual({
      ...body,
      requestId: "req-body",
    });
  });

  it("complète l'identifiant de corrélation depuis le contexte s'il manque", () => {
    expect(toApiError(body, { status: 400, requestId: "req-h" }).requestId).toBe("req-h");
    expect(toApiError(body, { status: 400 })).not.toHaveProperty("requestId");
  });

  it.each([
    [400, "BAD_REQUEST", "Requête invalide"],
    [401, "UNAUTHENTICATED", "Authentification requise"],
    [403, "FORBIDDEN", "Accès refusé"],
    [404, "NOT_FOUND", "Ressource introuvable"],
    [409, "CONFLICT", "Conflit avec l'état de la ressource"],
    [422, "BAD_REQUEST", "Requête refusée"],
    [502, "INTERNAL_ERROR", "Erreur inattendue du serveur"],
  ])("construit une erreur générique pour le statut %i", (status, code, title) => {
    expect(toApiError("<html>erreur</html>", { status, requestId: "req-1" })).toEqual({
      type: "about:blank",
      title,
      status,
      code,
      requestId: "req-1",
    });
  });

  it.each([0, 99, 600, 400.5, Number.NaN])("traite le statut invalide %s comme 500", (status) => {
    const error = toApiError(undefined, { status });
    expect(error.status).toBe(500);
    expect(error.code).toBe("INTERNAL_ERROR");
    expect(error).not.toHaveProperty("requestId");
  });

  it("produit toujours un corps valide pour apiErrorSchema", () => {
    expect(apiErrorSchema.safeParse(toApiError({ title: 1 }, { status: 418 })).success).toBe(true);
  });

  it("expose le nom de l'en-tête de corrélation", () => {
    expect(REQUEST_ID_HEADER).toBe("x-request-id");
  });
});
