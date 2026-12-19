import { describe, expectTypeOf, it } from "vitest";

import type { IFlattenOptions } from "../../bezier";
import type { IPathLocation } from "../../path";
import type { IVec2 } from "../../vector";
import type { IValidateContourOptions, IValidationIssue } from "./validation-issue";

describe("IValidationIssue", () => {
  it("rend la position et le point facultatifs", () => {
    expectTypeOf<IValidationIssue["location"]>().toEqualTypeOf<IPathLocation | undefined>();
    expectTypeOf<IValidationIssue["point"]>().toEqualTypeOf<IVec2 | undefined>();
  });
});

describe("IValidateContourOptions", () => {
  it("étend les options d'aplatissement", () => {
    expectTypeOf<IValidateContourOptions>().toExtend<IFlattenOptions>();
  });
});
