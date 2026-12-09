import { describe, expect, it } from "vitest";

import { EColorModeStorage } from "./color-mode-storage";

describe("EColorModeStorage", () => {
  it("propose le cookie et localStorage", () => {
    expect(Object.values(EColorModeStorage)).toEqual(["cookie", "localStorage"]);
  });
});
