import { describe, expect, it } from "vitest";

import { invalidQueryError } from "./invalid-query-error";

describe("invalidQueryError", () => {
  it("crée une 400 INVALID_QUERY pour un paramètre invalide", () => {
    const error = invalidQueryError([{ message: "Champ inconnu.", path: ["sort", 0, "field"] }]);
    expect(error.problem).toMatchObject({
      status: 400,
      code: "INVALID_QUERY",
      title: "Paramètres de liste invalides",
      errors: [{ path: "sort.0.field", message: "Champ inconnu." }],
    });
  });

  it("crée une 400 QUERY_LIMIT_EXCEEDED quand une limite du contrat est dépassée", () => {
    const limit = {
      message: "100 éléments par page au maximum.",
      path: ["pageSize"],
      params: { code: "QUERY_LIMIT_EXCEEDED" },
    };
    expect(invalidQueryError([{ message: "Autre.", path: ["q"] }, limit]).problem).toMatchObject({
      code: "QUERY_LIMIT_EXCEEDED",
      title: "Limite de la requête de liste dépassée",
    });
    expect(invalidQueryError([{ message: "Sans params.", params: null } as never]).code).toBe(
      "INVALID_QUERY",
    );
  });
});
