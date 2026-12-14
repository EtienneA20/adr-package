import { describe, expect, it } from "vitest";

import { EAxis } from "./axis";

describe("EAxis", () => {
  it("expose des valeurs stables", () => {
    expect(EAxis).toEqual({ X: "x", Y: "y" });
  });
});
