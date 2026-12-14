import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { ICubicBezier } from "./cubic-bezier";

describe("ICubicBezier", () => {
  it("décrit quatre points de contrôle en lecture seule", () => {
    expectTypeOf<ICubicBezier>().toEqualTypeOf<{
      readonly p0: IVec2;
      readonly p1: IVec2;
      readonly p2: IVec2;
      readonly p3: IVec2;
    }>();
  });
});
