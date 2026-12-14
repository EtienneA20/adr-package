import { describe, expectTypeOf, it } from "vitest";

import type { IShapeDocument } from "../../document";
import type { ISvgImportWarning } from "../svg-import-warning";
import type { ISvgImportResult } from "./svg-import-result";

describe("ISvgImportResult", () => {
  it("associe le document lu et ses avertissements", () => {
    expectTypeOf<ISvgImportResult["document"]>().toEqualTypeOf<IShapeDocument>();
    expectTypeOf<ISvgImportResult["warnings"]>().toEqualTypeOf<readonly ISvgImportWarning[]>();
  });
});
