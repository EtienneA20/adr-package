import { describe, expect, expectTypeOf, it } from "vitest";

import type { ISnapOptions } from "../../snap";
import { DEFAULT_SNAP_SETTINGS, type ISnapSettings } from "./snap-settings";

describe("DEFAULT_SNAP_SETTINGS", () => {
  it("active l'aimantation dans un rayon de 8 pixels", () => {
    expect(DEFAULT_SNAP_SETTINGS).toEqual({ enabled: true, radius: 8 });
    expectTypeOf<ISnapSettings["kinds"]>().toEqualTypeOf<ISnapOptions["kinds"]>();
  });
});
