import { describe, expectTypeOf, it } from "vitest";

import type { IPart } from "../../document";
import type { EDxfVersion } from "../dxf-version";
import type { IDxfExportOptions } from "./dxf-export-options";

describe("IDxfExportOptions", () => {
  it("n'a que des options facultatives", () => {
    expectTypeOf<object>().toExtend<IDxfExportOptions>();
    expectTypeOf<Required<IDxfExportOptions>["version"]>().toEqualTypeOf<EDxfVersion>();
    expectTypeOf<Required<IDxfExportOptions>["layerName"]>().toEqualTypeOf<
      (part: IPart) => string
    >();
  });
});
