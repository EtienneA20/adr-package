import { describe, expect, it } from "vitest";

import { ERowActionKind } from "./row-action-kind";

describe("ERowActionKind", () => {
  it("liste les actions courantes", () => {
    expect(Object.values(ERowActionKind)).toEqual(["view", "edit", "duplicate", "delete"]);
  });
});
