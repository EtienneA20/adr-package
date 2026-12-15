import { describe, expect, it } from "vitest";

import { EEdgeProfileKind } from "./edge-profile-kind";

describe("EEdgeProfileKind", () => {
  it("expose des valeurs stables", () => {
    expect(EEdgeProfileKind).toEqual({
      FLAT: "flat",
      BEVEL: "bevel",
      CONCAVE: "concave",
      CONVEX: "convex",
      ROUNDED: "rounded",
      CUSTOM: "custom",
    });
  });
});
