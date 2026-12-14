import { describe, expect, it } from "vitest";

import { EHandleSide } from "./handle-side";

describe("EHandleSide", () => {
  it("expose des valeurs stables", () => {
    expect(EHandleSide).toEqual({ IN: "in", OUT: "out" });
  });
});
