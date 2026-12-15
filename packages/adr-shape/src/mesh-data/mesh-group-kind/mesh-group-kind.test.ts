import { describe, expect, it } from "vitest";

import { EMeshGroupKind } from "./mesh-group-kind";

describe("EMeshGroupKind", () => {
  it("expose des valeurs stables", () => {
    expect(EMeshGroupKind).toEqual({
      TOP: "top",
      BOTTOM: "bottom",
      SIDE: "side",
      PROFILE: "profile",
      CAP: "cap",
    });
  });
});
