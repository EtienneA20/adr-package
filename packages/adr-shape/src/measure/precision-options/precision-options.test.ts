import { describe, expectTypeOf, it } from "vitest";

import type { IPrecisionOptions } from "./precision-options";

describe("IPrecisionOptions", () => {
  it("rend la précision facultative", () => {
    expectTypeOf<IPrecisionOptions>().toEqualTypeOf<{ readonly precision?: number }>();
  });
});
