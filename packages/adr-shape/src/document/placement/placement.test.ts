import { describe, expectTypeOf, it } from "vitest";

import type { EPlacementKind } from "../placement-kind";
import type { IAnchoredPlacement, IFreePlacement, Placement } from "./placement";

describe("Placement", () => {
  it("est une union discriminée par kind", () => {
    expectTypeOf<Placement>().toEqualTypeOf<IFreePlacement | IAnchoredPlacement>();
    expectTypeOf<Placement["kind"]>().toEqualTypeOf<EPlacementKind>();
    expectTypeOf<Extract<Placement, { kind: "anchored" }>>().toEqualTypeOf<IAnchoredPlacement>();
  });
});
