import { describe, expect, it } from "vitest";

import { isWithinDepth } from "./nesting-depth";

const nested = (levels: number): unknown => {
  let value: unknown = 1;
  for (let i = 0; i < levels; i++) value = i % 2 === 0 ? { a: value } : [value];
  return value;
};

describe("isWithinDepth", () => {
  it("compte les niveaux d'objets et de tableaux", () => {
    expect(isWithinDepth(nested(3), 3)).toBe(true);
    expect(isWithinDepth(nested(4), 3)).toBe(false);
  });

  it("accepte les valeurs simples et null", () => {
    expect(isWithinDepth(null, 0)).toBe(true);
    expect(isWithinDepth("texte", 0)).toBe(true);
    expect(isWithinDepth({ a: null, b: undefined }, 1)).toBe(true);
  });

  it("n'épuise pas la pile sur une valeur très profonde", () => {
    expect(isWithinDepth(nested(200_000), 100)).toBe(false);
  });
});
