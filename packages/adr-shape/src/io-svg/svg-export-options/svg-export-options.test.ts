import { describe, expectTypeOf, it } from "vitest";

import type { ISvgExportOptions } from "./svg-export-options";

describe("ISvgExportOptions", () => {
  it("n'a que des options facultatives", () => {
    expectTypeOf<Required<ISvgExportOptions>["partIds"]>().toEqualTypeOf<readonly string[]>();
    expectTypeOf<object>().toExtend<ISvgExportOptions>();
  });
});
