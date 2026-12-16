import { describe, expectTypeOf, it } from "vitest";

import type { PatternZone } from "../surface-zone";
import type { ISurfacePattern } from "./surface-pattern";

describe("ISurfacePattern", () => {
  it("désigne ses plages et son matériau de façon facultative", () => {
    expectTypeOf<ISurfacePattern["edgeRanges"]>().toEqualTypeOf<readonly string[] | undefined>();
    expectTypeOf<ISurfacePattern["zones"]>().toEqualTypeOf<readonly PatternZone[]>();
    expectTypeOf<ISurfacePattern["materialId"]>().toEqualTypeOf<string | undefined>();
  });
});
