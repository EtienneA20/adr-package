import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { ESnapKind } from "../snap-kind";
import type { ISnapOptions } from "./snap-options";

describe("ISnapOptions", () => {
  it("exige seulement le rayon", () => {
    expectTypeOf<{ radius: number }>().toExtend<ISnapOptions>();
    expectTypeOf<ISnapOptions["kinds"]>().toEqualTypeOf<readonly ESnapKind[] | undefined>();
    expectTypeOf<ISnapOptions["origin"]>().toEqualTypeOf<IVec2 | undefined>();
  });
});
