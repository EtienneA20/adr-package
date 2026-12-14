import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { EAnchorKind } from "../anchor-kind";
import type { IAnchor, IArcOrigin } from "./anchor";

describe("IAnchor", () => {
  it("porte un identifiant, une position, deux poignées et un type", () => {
    expectTypeOf<IAnchor["id"]>().toEqualTypeOf<string>();
    expectTypeOf<IAnchor["handleIn"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<IAnchor["kind"]>().toEqualTypeOf<EAnchorKind>();
    expectTypeOf<IAnchor["arc"]>().toEqualTypeOf<IArcOrigin | undefined>();
  });
});

describe("IArcOrigin", () => {
  it("décrit un arc par son centre, son rayon et ses angles", () => {
    expectTypeOf<keyof IArcOrigin>().toEqualTypeOf<
      "center" | "radius" | "startAngle" | "sweepAngle"
    >();
  });
});
