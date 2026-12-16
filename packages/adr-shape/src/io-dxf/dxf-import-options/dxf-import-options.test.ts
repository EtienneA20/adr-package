import { describe, expectTypeOf, it } from "vitest";

import type { IIdOptions } from "../../create";
import type { ELengthUnit } from "../../units";
import type { IDxfImportOptions } from "./dxf-import-options";

describe("IDxfImportOptions", () => {
  it("étend les options d'identifiants, toutes facultatives", () => {
    expectTypeOf<IDxfImportOptions>().toExtend<IIdOptions>();
    expectTypeOf<object>().toExtend<IDxfImportOptions>();
    expectTypeOf<IDxfImportOptions["unit"]>().toEqualTypeOf<ELengthUnit | undefined>();
  });
});
