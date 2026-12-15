import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { ILineSegment } from "./line-segment";

describe("ILineSegment", () => {
  it("relie deux points", () => {
    expectTypeOf<ILineSegment["from"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<ILineSegment["to"]>().toEqualTypeOf<IVec2>();
  });
});
