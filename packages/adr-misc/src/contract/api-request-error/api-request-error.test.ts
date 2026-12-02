import { describe, expect, it } from "vitest";

import type { ApiError } from "../api-error";
import { ApiRequestError, isApiRequestError } from "./api-request-error";

const problem: ApiError = {
  type: "about:blank",
  title: "Requête invalide",
  status: 400,
  detail: "Le titre est obligatoire.",
  code: "VALIDATION_FAILED",
  errors: [{ path: "title", message: "Le titre est obligatoire." }],
  requestId: "req-1",
};

describe("ApiRequestError", () => {
  it("expose le problème, le statut, le code, l'identifiant et les problèmes par champ", () => {
    const error = new ApiRequestError(problem);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiRequestError");
    expect(error.problem).toBe(problem);
    expect(error.status).toBe(400);
    expect(error.code).toBe("VALIDATION_FAILED");
    expect(error.requestId).toBe("req-1");
    expect(error.issues).toEqual(problem.errors);
  });

  it("prend le détail comme message, ou le titre à défaut", () => {
    expect(new ApiRequestError(problem).message).toBe("Le titre est obligatoire.");
    expect(new ApiRequestError({ ...problem, detail: undefined }).message).toBe("Requête invalide");
  });

  it("renvoie une liste vide de problèmes et aucun identifiant s'ils sont absents", () => {
    const error = new ApiRequestError({ type: "about:blank", title: "x", status: 500, code: "E" });
    expect(error.issues).toEqual([]);
    expect(error.requestId).toBeUndefined();
  });

  it("conserve la cause transmise", () => {
    const cause = new Error("réseau");
    expect(new ApiRequestError(problem, { cause }).cause).toBe(cause);
  });
});

describe("isApiRequestError", () => {
  it("reconnaît une instance", () => {
    expect(isApiRequestError(new ApiRequestError(problem))).toBe(true);
  });

  it("reconnaît une erreur venant d'une autre copie du module", () => {
    const foreign = Object.assign(new Error("x"), { name: "ApiRequestError", problem });
    expect(isApiRequestError(foreign)).toBe(true);
  });

  it.each([
    ["une erreur quelconque", new Error("x")],
    [
      "une erreur du même nom sans problème",
      Object.assign(new Error("x"), { name: "ApiRequestError" }),
    ],
    ["un objet qui imite l'erreur", { name: "ApiRequestError", problem }],
    ["null", null],
  ])("refuse %s", (_label, value) => {
    expect(isApiRequestError(value)).toBe(false);
  });
});
