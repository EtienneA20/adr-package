import { describe, expect, it, vi } from "vitest";

import { HttpNotifierContext } from "./http-notifier";

describe("HttpNotifierContext", () => {
  it("reste le même contexte dans une autre copie du module (sous-chemins CommonJS)", async () => {
    vi.resetModules();
    const copy = await import("./http-notifier");
    expect(copy.HttpNotifierContext).toBe(HttpNotifierContext);
  });
});
