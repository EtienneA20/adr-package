import { describe, expect, it } from "vitest";

import { dxfUnitScale } from "./dxf-units";

describe("dxfUnitScale", () => {
  it("convertit les unités physiques en mm", () => {
    expect(dxfUnitScale(4)).toBe(1);
    expect(dxfUnitScale(1)).toBe(25.4);
    expect(dxfUnitScale(6)).toBe(1000);
  });

  it("ne donne rien sans unité ou pour une unité inconnue", () => {
    expect(dxfUnitScale(undefined)).toBeUndefined();
    expect(dxfUnitScale(0)).toBeUndefined();
    expect(dxfUnitScale(18)).toBeUndefined();
  });
});
