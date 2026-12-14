import { describe, expectTypeOf, it } from "vitest";

import type { IFlattenOptions } from "../../bezier";
import type { IIdOptions } from "../../create";
import type { EOffsetJoin } from "../offset-join";
import type { IOffsetOptions } from "./offset-options";

describe("IOffsetOptions", () => {
  it("réunit aplatissement, identifiants et jointures", () => {
    expectTypeOf<IOffsetOptions>().toExtend<IFlattenOptions & IIdOptions>();
    expectTypeOf<IOffsetOptions["join"]>().toEqualTypeOf<EOffsetJoin | undefined>();
  });
});
