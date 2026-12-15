import { describe, expectTypeOf, it } from "vitest";

import type { EEdgeProfileKind } from "../edge-profile-kind";
import type { EdgeProfile, IFlatProfile, IMicroBevel } from "./edge-profile";

describe("EdgeProfile", () => {
  it("se discrimine par sa nature", () => {
    expectTypeOf<EdgeProfile["kind"]>().toEqualTypeOf<EEdgeProfileKind>();
    expectTypeOf<Extract<EdgeProfile, { kind: "flat" }>>().toEqualTypeOf<IFlatProfile>();
  });

  it("porte un micro-biseau facultatif sur la pente plate", () => {
    expectTypeOf<IFlatProfile["microBevel"]>().toEqualTypeOf<IMicroBevel | undefined>();
  });
});
