import { describe, expect, it } from "vitest";

import { ESelectionKind } from "./selection-kind";

describe("ESelectionKind", () => {
  it("expose des valeurs stables en kebab-case", () => {
    expect(Object.values(ESelectionKind)).toEqual(["part", "anchor", "handle", "segment"]);
  });
});
