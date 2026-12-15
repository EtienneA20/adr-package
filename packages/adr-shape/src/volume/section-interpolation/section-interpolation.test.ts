import { describe, expect, it } from "vitest";

import { ESectionInterpolation } from "./section-interpolation";

describe("ESectionInterpolation", () => {
  it("expose des valeurs stables", () => {
    expect(ESectionInterpolation).toEqual({ LINEAR: "linear", SMOOTH: "smooth" });
  });
});
