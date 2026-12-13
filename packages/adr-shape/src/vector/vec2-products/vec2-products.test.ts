import { describe, expect, it } from "vitest";

import { vec2 } from "../vec2";
import { vec2Cross, vec2Dot } from "./vec2-products";

describe("vec2Dot", () => {
  it("vaut 0 pour des vecteurs perpendiculaires", () => {
    expect(vec2Dot(vec2(1, 0), vec2(0, 5))).toBe(0);
  });

  it("calcule la somme des produits des composantes", () => {
    expect(vec2Dot(vec2(1, 2), vec2(3, 4))).toBe(11);
  });
});

describe("vec2Cross", () => {
  it("est positif quand b est à gauche de a", () => {
    expect(vec2Cross(vec2(1, 0), vec2(0, 1))).toBe(1);
  });

  it("est négatif quand b est à droite de a", () => {
    expect(vec2Cross(vec2(1, 0), vec2(0, -1))).toBe(-1);
  });

  it("vaut 0 pour des vecteurs colinéaires", () => {
    expect(vec2Cross(vec2(2, 4), vec2(-1, -2))).toBe(0);
  });
});
