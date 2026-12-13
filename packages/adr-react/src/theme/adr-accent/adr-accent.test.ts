import { describe, expect, expectTypeOf, it } from "vitest";

import { EAdrAccent } from "./adr-accent";

describe("EAdrAccent", () => {
  it("liste le corail et une palette par section", () => {
    expect(Object.values(EAdrAccent)).toEqual(["coral", "react", "nest", "misc", "shape"]);
  });

  it("type les valeurs possibles", () => {
    expectTypeOf<EAdrAccent>().toEqualTypeOf<"coral" | "react" | "nest" | "misc" | "shape">();
  });
});
