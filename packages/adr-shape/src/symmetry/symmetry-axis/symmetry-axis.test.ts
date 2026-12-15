import { describe, expectTypeOf, it } from "vitest";

import type { ILine } from "../../transform";
import type { ISymmetryAxis } from "./symmetry-axis";

describe("ISymmetryAxis", () => {
  it("porte la pièce et l'axe dans son repère", () => {
    expectTypeOf<ISymmetryAxis["partId"]>().toEqualTypeOf<string>();
    expectTypeOf<ISymmetryAxis["axis"]>().toEqualTypeOf<ILine>();
  });
});
