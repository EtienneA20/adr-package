import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { IDENTITY_MATRIX } from "../matrix-2d";
import { applyToPoint, applyToVector } from "./apply-matrix";

const MATRIX = { a: 2, b: 1, c: -1, d: 3, e: 10, f: 20 };

describe("applyToPoint", () => {
  it("applique les coefficients et la translation", () => {
    expect(applyToPoint(MATRIX, vec2(1, 2))).toEqual({ x: 10, y: 27 });
  });

  it("ne change rien avec l'identité", () => {
    expect(applyToPoint(IDENTITY_MATRIX, vec2(4, -5))).toEqual({ x: 4, y: -5 });
  });
});

describe("applyToVector", () => {
  it("ignore la translation", () => {
    expect(applyToVector(MATRIX, vec2(1, 2))).toEqual({ x: 0, y: 7 });
  });
});
