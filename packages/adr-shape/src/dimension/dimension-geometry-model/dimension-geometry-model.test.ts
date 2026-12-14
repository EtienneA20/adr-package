import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { IDimensionArrow, IDimensionGeometry } from "./dimension-geometry-model";

describe("IDimensionGeometry", () => {
  it("décrit lignes, flèches, centre facultatif et texte d'une cote", () => {
    expectTypeOf<IDimensionGeometry["line"]>().toEqualTypeOf<readonly [IVec2, IVec2]>();
    expectTypeOf<IDimensionGeometry["arrows"]>().toEqualTypeOf<readonly IDimensionArrow[]>();
    expectTypeOf<IDimensionGeometry["center"]>().toEqualTypeOf<IVec2 | undefined>();
    expectTypeOf<IDimensionArrow["direction"]>().toEqualTypeOf<IVec2>();
  });
});
