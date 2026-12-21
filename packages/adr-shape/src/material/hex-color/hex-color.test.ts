import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { formatHexColor, isHexColor, linearToSrgb, parseHexColor, srgbToLinear } from "./hex-color";

describe("hex-color", () => {
  it("accepte #rgb et #rrggbb, quelle que soit la casse", () => {
    expect(isHexColor("#fff")).toBe(true);
    expect(isHexColor("#A0b1C2")).toBe(true);
    expect(isHexColor("fff")).toBe(false);
    expect(isHexColor("#ffff")).toBe(false);
    expect(isHexColor("red")).toBe(false);
  });

  it("lit les composantes, en doublant les chiffres de la forme courte", () => {
    expect(parseHexColor("#f80")).toEqual([1, 0x88 / 255, 0]);
    expect(parseHexColor("#336699")).toEqual([0x33 / 255, 0x66 / 255, 0x99 / 255]);
  });

  it("écrit une couleur bornée et arrondie à l'octet", () => {
    expect(formatHexColor([1, 0.5, 0])).toBe("#ff8000");
    expect(formatHexColor([2, -1, 0.999])).toBe("#ff00ff");
  });

  it("relit à l'identique une couleur écrite", async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 0, max: 0xffffff }), (value) => {
        const text = `#${value.toString(16).padStart(6, "0")}`;
        expect(formatHexColor(parseHexColor(text))).toBe(text);
      }),
    );
  });

  it("convertit sRGB et linéaire l'un dans l'autre, des deux côtés du coude", async () => {
    expect(srgbToLinear(0.02)).toBeCloseTo(0.02 / 12.92, 12);
    expect(linearToSrgb(0.001)).toBeCloseTo(0.01292, 12);
    await fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (value) => {
        expect(linearToSrgb(srgbToLinear(value))).toBeCloseTo(value, 9);
      }),
    );
  });
});
