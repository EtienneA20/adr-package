import { describe, expect, expectTypeOf, it } from "vitest";

import { ESurfaceZone, type PatternZone } from "./surface-zone";

describe("ESurfaceZone", () => {
  it("expose des valeurs stables", () => {
    expect(Object.values(ESurfaceZone)).toEqual([
      "top",
      "bottom",
      "side",
      "profile",
      "cap",
      "pattern",
    ]);
  });

  it("réserve aux motifs les faces et le flanc", () => {
    expectTypeOf<PatternZone>().toEqualTypeOf<"top" | "bottom" | "side">();
    expectTypeOf<PatternZone>().toExtend<ESurfaceZone>();
  });
});
