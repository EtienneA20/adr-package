import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { IReferenceImage } from "./reference-image";

describe("IReferenceImage", () => {
  it("situe l'image dans le document et garde sa taille en pixels", () => {
    expectTypeOf<IReferenceImage["position"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<IReferenceImage["scale"]>().toEqualTypeOf<number>();
    expectTypeOf<IReferenceImage["source"]>().toEqualTypeOf<string>();
  });
});
