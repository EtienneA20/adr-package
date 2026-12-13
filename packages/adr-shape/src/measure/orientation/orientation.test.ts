import { describe, expect, it } from "vitest";

import { EOrientation } from "./orientation";

describe("EOrientation", () => {
  it("expose des valeurs stables", () => {
    expect(EOrientation).toEqual({
      COUNTERCLOCKWISE: "counterclockwise",
      CLOCKWISE: "clockwise",
      DEGENERATE: "degenerate",
    });
  });
});
