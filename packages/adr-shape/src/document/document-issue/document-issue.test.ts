import { describe, expectTypeOf, it } from "vitest";

import type { IValidationIssue } from "../../validate";
import type { IDocumentIssue, IValidateDocumentOptions } from "./document-issue";

describe("IDocumentIssue", () => {
  it("étend IValidationIssue avec la pièce", () => {
    expectTypeOf<IDocumentIssue>().toExtend<IValidationIssue>();
    expectTypeOf<IDocumentIssue["partId"]>().toEqualTypeOf<string>();
  });

  it("accepte la tolérance et la longueur minimale", () => {
    expectTypeOf<IValidateDocumentOptions>().toEqualTypeOf<{
      readonly tolerance?: number;
      readonly minSegmentLength?: number;
    }>();
  });
});
