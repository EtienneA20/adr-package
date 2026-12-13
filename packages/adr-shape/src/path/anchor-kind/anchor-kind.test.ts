import { describe, expect, expectTypeOf, it } from "vitest";

import { EAnchorKind } from "./anchor-kind";

describe("EAnchorKind", () => {
  it("expose les quatre types d'ancre", () => {
    expect(Object.values(EAnchorKind)).toEqual(["corner", "smooth", "symmetric", "sharp"]);
  });

  it("définit le type union des valeurs", () => {
    expectTypeOf<EAnchorKind>().toEqualTypeOf<"corner" | "smooth" | "symmetric" | "sharp">();
  });
});
