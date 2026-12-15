import { describe, expectTypeOf, it } from "vitest";

import type { EVolumeKind } from "../volume-kind";
import type { IExtrusionVolume, ILoftVolume, PartVolume } from "./part-volume";

describe("PartVolume", () => {
  it("se discrimine par sa nature", () => {
    expectTypeOf<PartVolume["kind"]>().toEqualTypeOf<EVolumeKind>();
    expectTypeOf<Extract<PartVolume, { kind: "loft" }>>().toEqualTypeOf<ILoftVolume>();
    expectTypeOf<Extract<PartVolume, { kind: "extrusion" }>>().toEqualTypeOf<IExtrusionVolume>();
  });
});
