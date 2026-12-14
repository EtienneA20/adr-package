import { describe, expect, it } from "vitest";

import { EMPTY_SELECTION } from "./empty-selection";

describe("EMPTY_SELECTION", () => {
  it("est une liste vide figée", () => {
    expect(EMPTY_SELECTION).toEqual([]);
    expect(Object.isFrozen(EMPTY_SELECTION)).toBe(true);
  });
});
