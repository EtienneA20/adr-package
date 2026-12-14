import { describe, expectTypeOf, it } from "vitest";

import type { IBounds, IExtent } from "./bounds";

describe("IBounds", () => {
  it("décrit les quatre bornes en lecture seule", () => {
    expectTypeOf<IBounds>().toEqualTypeOf<{
      readonly minX: number;
      readonly minY: number;
      readonly maxX: number;
      readonly maxY: number;
    }>();
  });
});

describe("IExtent", () => {
  it("décrit le minimum, le maximum et la taille", () => {
    expectTypeOf<IExtent>().toEqualTypeOf<{
      readonly min: number;
      readonly max: number;
      readonly size: number;
    }>();
  });
});
