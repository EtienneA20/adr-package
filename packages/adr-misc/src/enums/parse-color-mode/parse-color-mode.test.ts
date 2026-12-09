import { describe, expect, it } from "vitest";

import { EColorMode } from "../color-mode";
import { parseColorMode } from "./parse-color-mode";

describe("parseColorMode", () => {
  it("renvoie un mode connu tel quel", () => {
    expect(parseColorMode("dark")).toBe(EColorMode.DARK);
    expect(parseColorMode("light")).toBe(EColorMode.LIGHT);
  });

  it("revient au mode clair pour une valeur absente ou inconnue", () => {
    for (const value of [undefined, null, "", "system", "DARK", 1, {}]) {
      expect(parseColorMode(value)).toBe(EColorMode.LIGHT);
    }
  });
});
