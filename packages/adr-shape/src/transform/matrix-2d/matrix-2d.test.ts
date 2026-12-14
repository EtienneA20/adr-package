import { describe, expect, it } from "vitest";

import { IDENTITY_MATRIX } from "./matrix-2d";

describe("IDENTITY_MATRIX", () => {
  it("a une diagonale unitaire et aucune translation", () => {
    expect(IDENTITY_MATRIX).toEqual({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
  });
});
