import { describe, expect, it } from "vitest";

import { DEFAULT_GRID } from "./grid-settings";

describe("DEFAULT_GRID", () => {
  it("vaut un pas de 10 mm divisé en 10", () => {
    expect(DEFAULT_GRID).toEqual({ spacing: 10, subdivisions: 10 });
  });
});
