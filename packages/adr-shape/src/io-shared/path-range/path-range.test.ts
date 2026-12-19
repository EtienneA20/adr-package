import { describe, expect, it } from "vitest";

import { square } from "../../test-utils";
import { MAX_COORDINATE } from "../../units";
import { vec2 } from "../../vector";
import { isPathWithinRange, isWithin } from "./path-range";

describe("isWithin", () => {
  it("accepte la limite, refuse au-delà et les valeurs non finies", () => {
    expect(isWithin(vec2(-10, 10), 10)).toBe(true);
    expect(isWithin(vec2(10.001, 0), 10)).toBe(false);
    expect(isWithin(vec2(0, -10.001), 10)).toBe(false);
    expect(isWithin(vec2(Number.NaN, 0), 10)).toBe(false);
    expect(isWithin(vec2(0, Infinity), 10)).toBe(false);
  });
});

describe("isPathWithinRange", () => {
  const path = square("a", vec2(0, 0), 10);
  const withFirst = (patch: object) => ({
    ...path,
    anchors: path.anchors.map((anchor, index) => (index === 0 ? { ...anchor, ...patch } : anchor)),
  });
  const far = vec2(MAX_COORDINATE * 2, 0);

  it("accepte un tracé ordinaire", () => {
    expect(isPathWithinRange(path)).toBe(true);
  });

  it.each(["position", "handleIn", "handleOut"])("refuse un tracé dont %s est trop loin", (key) => {
    expect(isPathWithinRange(withFirst({ [key]: far }))).toBe(false);
  });
});
