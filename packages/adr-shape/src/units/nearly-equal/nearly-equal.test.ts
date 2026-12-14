import { describe, expect, it } from "vitest";

import { nearlyEqual } from "./nearly-equal";

describe("nearlyEqual", () => {
  it("absorbe les erreurs d'arrondi par défaut", () => {
    expect(nearlyEqual(0.1 + 0.2, 0.3)).toBe(true);
  });

  it("distingue des valeurs au-delà de EPSILON", () => {
    expect(nearlyEqual(1, 1 + 1e-6)).toBe(false);
  });

  it("respecte la tolérance fournie, bornes comprises", () => {
    expect(nearlyEqual(10, 10.5, 0.5)).toBe(true);
    expect(nearlyEqual(10, 10.6, 0.5)).toBe(false);
  });

  it("renvoie false si une valeur est NaN", () => {
    expect(nearlyEqual(Number.NaN, Number.NaN)).toBe(false);
  });
});
