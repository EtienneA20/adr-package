import { describe, expectTypeOf, it } from "vitest";

import type { EDxfImportWarningCode } from "../dxf-import-warning-code";
import type { IDxfImportWarning } from "./dxf-import-warning";

describe("IDxfImportWarning", () => {
  it("porte un code stable et l'entité concernée, facultative", () => {
    expectTypeOf<IDxfImportWarning["code"]>().toEqualTypeOf<EDxfImportWarningCode>();
    expectTypeOf<IDxfImportWarning["entity"]>().toEqualTypeOf<string | undefined>();
  });
});
