import { describe, expect, it } from "vitest";

import { EPlacementKind } from "./placement-kind";

describe("EPlacementKind", () => {
  it("expose des valeurs stables", () => {
    expect(EPlacementKind).toEqual({ FREE: "free", ANCHORED: "anchored" });
  });
});
