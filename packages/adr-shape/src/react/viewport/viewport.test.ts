import { describe, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import type { IViewport } from "./viewport";

describe("IViewport", () => {
  it("porte un zoom et un décalage écran", () => {
    expectTypeOf<IViewport["zoom"]>().toEqualTypeOf<number>();
    expectTypeOf<IViewport["offset"]>().toEqualTypeOf<IVec2>();
  });
});
