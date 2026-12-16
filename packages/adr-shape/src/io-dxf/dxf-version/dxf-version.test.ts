import { describe, expect, expectTypeOf, it } from "vitest";

import { EDxfVersion } from "./dxf-version";

describe("EDxfVersion", () => {
  it("expose des valeurs stables", () => {
    expect(Object.values(EDxfVersion)).toEqual(["R12", "R2000"]);
    expectTypeOf<EDxfVersion>().toEqualTypeOf<"R12" | "R2000">();
  });
});
