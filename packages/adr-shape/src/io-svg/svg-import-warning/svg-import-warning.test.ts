import { describe, expectTypeOf, it } from "vitest";

import type { ESvgImportWarningCode } from "../svg-import-warning-code";
import type { ISvgImportWarning } from "./svg-import-warning";

describe("ISvgImportWarning", () => {
  it("porte un code stable et l'élément concerné, facultatif", () => {
    expectTypeOf<ISvgImportWarning["code"]>().toEqualTypeOf<ESvgImportWarningCode>();
    expectTypeOf<ISvgImportWarning["element"]>().toEqualTypeOf<string | undefined>();
  });
});
