import { describe, expect, it } from "vitest";

import { EVolumeKind } from "./volume-kind";

describe("EVolumeKind", () => {
  it("expose des valeurs stables", () => {
    expect(EVolumeKind).toEqual({ EXTRUSION: "extrusion", LOFT: "loft" });
  });
});
