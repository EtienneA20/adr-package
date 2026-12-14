import { describe, expect, it } from "vitest";

import { vec2, vec2Equals } from "./vec2";

describe("vec2", () => {
  it("crée un vecteur", () => {
    expect(vec2(1, -2)).toEqual({ x: 1, y: -2 });
  });
});

describe("vec2Equals", () => {
  it("absorbe les erreurs d'arrondi", () => {
    expect(vec2Equals(vec2(0.1 + 0.2, 1), vec2(0.3, 1))).toBe(true);
  });

  it("distingue deux vecteurs différents sur une seule composante", () => {
    expect(vec2Equals(vec2(1, 2), vec2(1, 2.001))).toBe(false);
    expect(vec2Equals(vec2(1.001, 2), vec2(1, 2))).toBe(false);
  });

  it("respecte la tolérance fournie", () => {
    expect(vec2Equals(vec2(1, 2), vec2(1.004, 1.996), 0.005)).toBe(true);
  });
});
