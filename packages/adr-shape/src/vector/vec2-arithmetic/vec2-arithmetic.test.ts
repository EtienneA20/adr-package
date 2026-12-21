import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { vec2, vec2Equals } from "../vec2";
import { vec2Add, vec2Lerp, vec2Scale, vec2Sub } from "./vec2-arithmetic";

const coordinate = fc.double({ min: -1e4, max: 1e4, noNaN: true });
const vector = fc.record({ x: coordinate, y: coordinate });

describe("vec2Add", () => {
  it("additionne composante par composante", () => {
    expect(vec2Add(vec2(1, 2), vec2(10, 20))).toEqual({ x: 11, y: 22 });
  });
});

describe("vec2Sub", () => {
  it("soustrait composante par composante", () => {
    expect(vec2Sub(vec2(5, 5), vec2(2, 1))).toEqual({ x: 3, y: 4 });
  });

  it("est l'inverse de vec2Add", async () => {
    await fc.assert(
      fc.property(vector, vector, (a, b) => {
        expect(vec2Equals(vec2Sub(vec2Add(a, b), b), a, 1e-9)).toBe(true);
      }),
    );
  });
});

describe("vec2Scale", () => {
  it("multiplie chaque composante", () => {
    expect(vec2Scale(vec2(1, -2), 3)).toEqual({ x: 3, y: -6 });
  });
});

describe("vec2Lerp", () => {
  it("renvoie les extrémités pour t = 0 et t = 1", () => {
    const a = vec2(1, 2);
    const b = vec2(5, -6);
    expect(vec2Lerp(a, b, 0)).toEqual(a);
    expect(vec2Lerp(a, b, 1)).toEqual(b);
  });

  it("donne le milieu pour t = 0,5 et extrapole hors de [0, 1]", () => {
    expect(vec2Lerp(vec2(0, 0), vec2(10, 20), 0.5)).toEqual({ x: 5, y: 10 });
    expect(vec2Lerp(vec2(0, 0), vec2(10, 0), 2)).toEqual({ x: 20, y: 0 });
  });
});
