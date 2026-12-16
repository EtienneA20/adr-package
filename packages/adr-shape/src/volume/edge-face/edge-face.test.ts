import { describe, expect, it } from "vitest";

import { EEdgeFace } from "./edge-face";

describe("EEdgeFace", () => {
  it("expose des valeurs stables", () => {
    expect(EEdgeFace).toEqual({ BOTH: "both", TOP: "top", BOTTOM: "bottom" });
  });
});
