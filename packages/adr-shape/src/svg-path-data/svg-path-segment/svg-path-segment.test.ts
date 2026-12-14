import { describe, expectTypeOf, it } from "vitest";

import type { SvgPathSegment } from "./svg-path-segment";

describe("SvgPathSegment", () => {
  it("se discrimine par kind", () => {
    expectTypeOf<SvgPathSegment["kind"]>().toEqualTypeOf<
      "move" | "line" | "cubic" | "arc" | "close"
    >();
  });
});
