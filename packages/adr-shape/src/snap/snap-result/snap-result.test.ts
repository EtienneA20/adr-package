import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { ISnapTarget } from "../snap-target";
import type { ISnapGuide, ISnapResult } from "./snap-result";

describe("ISnapResult", () => {
  it("donne le point aimanté, les cibles retenues et les traits d'aide", () => {
    expectTypeOf<ISnapResult["point"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<ISnapResult["targets"]>().toEqualTypeOf<readonly ISnapTarget[]>();
    expectTypeOf<ISnapResult["guides"]>().toEqualTypeOf<readonly ISnapGuide[]>();
  });
});

describe("ISnapGuide", () => {
  it("va d'un point de référence au point aimanté", () => {
    expectTypeOf<ISnapGuide["from"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<ISnapGuide["to"]>().toEqualTypeOf<IVec2>();
  });
});
