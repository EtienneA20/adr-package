import { describe, expectTypeOf, it } from "vitest";

import type { ITestPointerInput, ITestViewport } from "../../test-utils";
import type { IViewport } from "../viewport";
import type { IPointerInput } from "./pointer-input";

describe("IPointerInput", () => {
  it("a la forme des événements de test", () => {
    expectTypeOf<IPointerInput>().toEqualTypeOf<ITestPointerInput>();
    expectTypeOf<IViewport>().toEqualTypeOf<ITestViewport>();
  });
});
