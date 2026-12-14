import { describe, expect, expectTypeOf, it } from "vitest";

import type { IPointerInput } from "../pointer-input";
import { DRAG_THRESHOLD, type IGesture } from "./gesture";

describe("gesture", () => {
  it("distingue un clic d'un glisser à 3 pixels", () => {
    expect(DRAG_THRESHOLD).toBe(3);
    expectTypeOf<IGesture["move"]>().parameter(0).toEqualTypeOf<IPointerInput>();
  });
});
