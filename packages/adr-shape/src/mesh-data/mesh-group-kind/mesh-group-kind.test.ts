import { describe, expect, it } from "vitest";

import { ESurfaceZone } from "../../material";
import { EMeshGroupKind } from "./mesh-group-kind";

describe("EMeshGroupKind", () => {
  it("expose des valeurs stables, celles des zones de surface", () => {
    expect(EMeshGroupKind).toEqual({
      TOP: "top",
      BOTTOM: "bottom",
      SIDE: "side",
      PROFILE: "profile",
      CAP: "cap",
      PATTERN: "pattern",
    });
    expect(EMeshGroupKind).toBe(ESurfaceZone);
  });
});
