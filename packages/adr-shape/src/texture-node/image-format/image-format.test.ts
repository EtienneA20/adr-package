import { describe, expect, expectTypeOf, it } from "vitest";

import { EImageFormat } from "./image-format";

describe("EImageFormat", () => {
  it("expose des valeurs stables, qui servent d'extension", () => {
    expect(Object.values(EImageFormat)).toEqual(["png", "webp"]);
    expectTypeOf<EImageFormat>().toEqualTypeOf<"png" | "webp">();
  });
});
