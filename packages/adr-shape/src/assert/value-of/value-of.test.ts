import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { valueOf } from "./value-of";

describe("valueOf", () => {
  it("renvoie la valeur d'une clé présente, même indéfinie", () => {
    expect(valueOf(new Map([["a", 1]]), "a")).toBe(1);
    expect(valueOf(new Map<string, number | undefined>([["u", undefined]]), "u")).toBeUndefined();
  });

  it("lève INVALID_ARGUMENT pour une clé absente", () => {
    expect(() => valueOf(new Map<string, number>(), "z")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
