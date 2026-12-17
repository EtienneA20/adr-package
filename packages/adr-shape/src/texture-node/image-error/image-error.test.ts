import { describe, expect, it } from "vitest";

import { EShapeErrorCode, ShapeError } from "../../errors";
import { withImageErrors } from "./image-error";

describe("withImageErrors", () => {
  it("renvoie le résultat de l'opération réussie", async () => {
    await expect(withImageErrors("Lecture", () => Promise.resolve(42))).resolves.toBe(42);
  });

  it("traduit une erreur de sharp en ShapeError en gardant le message d'origine", async () => {
    const failure = withImageErrors("Lecture", () =>
      Promise.reject(new Error("Input buffer contains unsupported image format")),
    );
    await expect(failure).rejects.toThrow(ShapeError);
    await expect(failure).rejects.toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      message: "Lecture de l'image impossible : Input buffer contains unsupported image format",
      details: { reason: "Input buffer contains unsupported image format" },
    });
  });

  it("accepte un rejet qui n'est pas une Error", async () => {
    await expect(
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- cas étudié
      withImageErrors("Encodage", () => Promise.reject("panne")),
    ).rejects.toMatchObject({ details: { reason: "panne" } });
  });
});
