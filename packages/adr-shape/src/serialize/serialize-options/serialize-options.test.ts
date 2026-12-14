import { describe, expectTypeOf, it } from "vitest";

import type { ISerializeOptions } from "./serialize-options";

describe("ISerializeOptions", () => {
  it("règle les décimales et l'indentation", () => {
    expectTypeOf<ISerializeOptions>().toEqualTypeOf<{
      readonly decimals?: number;
      readonly indent?: number;
    }>();
  });
});
