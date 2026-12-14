import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { defined } from "./defined";

describe("defined", () => {
  it("renvoie une valeur définie, même fausse", () => {
    expect(defined(0, "zéro")).toBe(0);
    expect(defined(null, "nul")).toBeNull();
  });

  it("lève INVALID_ARGUMENT pour une valeur indéfinie", () => {
    expect(() => defined<number>(undefined, "position")).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        details: { what: "position" },
      }),
    );
  });
});
