import { describe, expect, expectTypeOf, it } from "vitest";

import { EShapeErrorCode } from "./shape-error-code";

describe("EShapeErrorCode", () => {
  it("expose des codes stables en kebab-case", () => {
    expect(Object.values(EShapeErrorCode)).toEqual([
      "invalid-argument",
      "invalid-parameter",
      "anchor-not-found",
      "invalid-path",
      "singular-matrix",
    ]);
  });

  it("définit le type union des valeurs", () => {
    expectTypeOf<EShapeErrorCode>().toEqualTypeOf<
      | "invalid-argument"
      | "invalid-parameter"
      | "anchor-not-found"
      | "invalid-path"
      | "singular-matrix"
    >();
  });
});
