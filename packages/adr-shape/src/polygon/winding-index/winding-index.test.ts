import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { pointArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import { windingNumber } from "../winding-number";
import { windingIndex } from "./winding-index";

const square = [vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)];
const hole = [vec2(2, 2), vec2(2, 4), vec2(4, 4), vec2(4, 2)];

describe("windingIndex", () => {
  it("additionne les indices des polygones", () => {
    const winding = windingIndex([square, hole]);
    expect(winding(vec2(5, 5))).toBe(1);
    expect(winding(vec2(3, 3))).toBe(0);
    expect(winding(vec2(3, 3.5))).toBe(0);
    expect(winding(vec2(20, 5))).toBe(0);
    expect(winding(vec2(5, -1))).toBe(0);
    expect(windingIndex([square, square])(vec2(1, 9))).toBe(2);
  });

  it("gère un polygone plat et un ensemble vide", () => {
    expect(windingIndex([[vec2(0, 1), vec2(5, 1)]])(vec2(2, 1))).toBe(0);
    expect(windingIndex([])(vec2(0, 0))).toBe(0);
  });

  it("coïncide avec windingNumber", async () => {
    await fc.assert(
      fc.property(
        fc.array(pointArbitrary(50), { minLength: 3, maxLength: 30 }),
        pointArbitrary(60),
        (polygon, point) => {
          expect(windingIndex([polygon])(point)).toBe(windingNumber(point, polygon));
        },
      ),
    );
  });
});
