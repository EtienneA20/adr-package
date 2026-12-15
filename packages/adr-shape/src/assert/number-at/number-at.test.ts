import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { numberAt } from "./number-at";

describe("numberAt", () => {
  it("renvoie le nombre à l'index donné", () => {
    expect(numberAt([1.5, 2.5], 1)).toBe(2.5);
  });

  it("lève INVALID_ARGUMENT pour un index hors limites", () => {
    expect(() => numberAt([1], 3)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => numberAt([1], -1)).toThrow("hors limites");
  });
});
