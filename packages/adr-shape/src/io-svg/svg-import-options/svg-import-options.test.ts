import { describe, expectTypeOf, it } from "vitest";

import type { IIdOptions } from "../../create";
import type { ISvgImportOptions } from "./svg-import-options";

describe("ISvgImportOptions", () => {
  it("étend les options d'identifiants", () => {
    expectTypeOf<ISvgImportOptions>().toExtend<IIdOptions>();
    expectTypeOf<ISvgImportOptions["dpi"]>().toEqualTypeOf<number | undefined>();
  });
});
