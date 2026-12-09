import { describe, expect, it } from "vitest";

import { validationError } from "./validation-error";

describe("validationError", () => {
  it("crée une 400 VALIDATION_FAILED avec un problème par champ (comme adr-nest)", () => {
    const error = validationError([{ message: "Le titre est obligatoire.", path: ["title"] }]);
    expect(error.problem).toEqual({
      type: "about:blank",
      title: "Données invalides",
      status: 400,
      code: "VALIDATION_FAILED",
      errors: [{ path: "title", message: "Le titre est obligatoire." }],
    });
  });
});
