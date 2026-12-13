import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { windingNumber } from "./winding-number";

const square = [vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)];

describe("windingNumber", () => {
  it("vaut ±1 à l'intérieur selon le sens de parcours", () => {
    expect(windingNumber(vec2(5, 5), square)).toBe(1);
    expect(windingNumber(vec2(5, 5), [...square].reverse())).toBe(-1);
  });

  it("vaut 0 à l'extérieur", () => {
    expect(windingNumber(vec2(15, 5), square)).toBe(0);
    expect(windingNumber(vec2(-5, 5), square)).toBe(0);
    expect(windingNumber(vec2(5, 20), square)).toBe(0);
  });

  it("vaut 0 pour un polygone vide", () => {
    expect(windingNumber(vec2(0, 0), [])).toBe(0);
  });
});
