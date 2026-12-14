import { describe, expectTypeOf, it } from "vitest";

import type { IContour, IEdgeRange, INamedPoint } from "../../path";
import type { Placement } from "../placement";
import type { IPart } from "./part";

describe("IPart", () => {
  it("réunit contour, repères, placement et métadonnées", () => {
    expectTypeOf<IPart["contour"]>().toEqualTypeOf<IContour>();
    expectTypeOf<IPart["namedPoints"]>().toEqualTypeOf<readonly INamedPoint[]>();
    expectTypeOf<IPart["edgeRanges"]>().toEqualTypeOf<readonly IEdgeRange[]>();
    expectTypeOf<IPart["placement"]>().toEqualTypeOf<Placement>();
  });
});
