import { describe, expectTypeOf, it } from "vitest";

import type { IPath, IPathLocation } from "../../path";
import type { IEditResult } from "./edit-result";

describe("IEditResult", () => {
  it("expose le tracé et le report de positions", () => {
    expectTypeOf<IEditResult["path"]>().toEqualTypeOf<IPath>();
    expectTypeOf<IEditResult["remapLocation"]>().toEqualTypeOf<
      (location: IPathLocation) => IPathLocation | undefined
    >();
  });
});
