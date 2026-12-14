import { describe, expect, it } from "vitest";

import { EOffsetJoin } from "./offset-join";

describe("EOffsetJoin", () => {
  it("expose des valeurs stables", () => {
    expect(EOffsetJoin).toEqual({ ROUND: "round", MITER: "miter", BEVEL: "bevel" });
  });
});
