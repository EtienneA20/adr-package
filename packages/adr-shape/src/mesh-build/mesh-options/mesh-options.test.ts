import { describe, expectTypeOf, it } from "vitest";

import type { PartVolume } from "../../volume";
import type { IMeshOptions } from "./mesh-options";

describe("IMeshOptions", () => {
  it("rend chaque réglage facultatif", () => {
    expectTypeOf<IMeshOptions>().toExtend<object>();
    expectTypeOf<IMeshOptions["tolerance"]>().toEqualTypeOf<number | undefined>();
    expectTypeOf<IMeshOptions["defaultVolume"]>().toEqualTypeOf<PartVolume | undefined>();
  });
});
