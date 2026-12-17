import { describe, expect, expectTypeOf, it } from "vitest";

import { EMaterialFinish } from "./material-finish";

describe("EMaterialFinish", () => {
  it("expose des valeurs stables", () => {
    expect(Object.values(EMaterialFinish)).toEqual(["matte", "satin", "gloss"]);
  });

  it("définit le type union des valeurs", () => {
    expectTypeOf<EMaterialFinish>().toEqualTypeOf<"matte" | "satin" | "gloss">();
  });
});
