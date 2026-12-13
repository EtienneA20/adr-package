import { describe, expect, expectTypeOf, it } from "vitest";

import { DEFAULT_DPI, ELengthUnit } from "./length-unit";

describe("ELengthUnit", () => {
  it("expose les symboles usuels des unités", () => {
    expect(Object.values(ELengthUnit)).toEqual(["mm", "cm", "m", "in", "pt", "px"]);
  });

  it("définit le type union des valeurs", () => {
    expectTypeOf<ELengthUnit>().toEqualTypeOf<"mm" | "cm" | "m" | "in" | "pt" | "px">();
  });
});

describe("DEFAULT_DPI", () => {
  it("vaut la résolution CSS de référence", () => {
    expect(DEFAULT_DPI).toBe(96);
  });
});
