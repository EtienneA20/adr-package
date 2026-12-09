import { describe, expect, expectTypeOf, it } from "vitest";

import { COLOR_MODE_KEY, EColorMode } from "./color-mode";

describe("EColorMode", () => {
  it("n'a que deux modes, clair et sombre", () => {
    expect(Object.values(EColorMode)).toEqual(["light", "dark"]);
    expectTypeOf<EColorMode>().toEqualTypeOf<"light" | "dark">();
  });
});

describe("COLOR_MODE_KEY", () => {
  it("vaut « theme », comme l'attribut data-theme", () => {
    expect(COLOR_MODE_KEY).toBe("theme");
  });
});
