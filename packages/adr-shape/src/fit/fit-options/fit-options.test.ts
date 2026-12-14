import { describe, expectTypeOf, it } from "vitest";

import type { IIdOptions } from "../../create";
import type { IFitOptions } from "./fit-options";

describe("IFitOptions", () => {
  it("étend les options d'identifiants", () => {
    expectTypeOf<IFitOptions>().toExtend<IIdOptions>();
    expectTypeOf<IFitOptions["closed"]>().toEqualTypeOf<boolean | undefined>();
  });
});
