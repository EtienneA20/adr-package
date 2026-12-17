import { describe, expectTypeOf, it } from "vitest";

import type { IShapeDocument } from "../../document";
import type { IDxfImportWarning } from "../dxf-import-warning";
import type { IDxfImportResult } from "./dxf-import-result";

describe("IDxfImportResult", () => {
  it("associe le document lu et ses avertissements", () => {
    expectTypeOf<IDxfImportResult["document"]>().toEqualTypeOf<IShapeDocument>();
    expectTypeOf<IDxfImportResult["warnings"]>().toEqualTypeOf<readonly IDxfImportWarning[]>();
  });
});
