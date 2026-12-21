import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { screenToWorld, worldToScreen } from "./viewport-transform";

const viewport = { zoom: 2, offset: vec2(10, 100) };

describe("worldToScreen", () => {
  it("met à l'échelle et retourne l'axe y", () => {
    expect(worldToScreen(viewport, vec2(5, 5))).toEqual(vec2(20, 90));
    expect(worldToScreen(viewport, vec2(0, 0))).toEqual(viewport.offset);
  });
});

describe("screenToWorld", () => {
  it("inverse worldToScreen (propriété)", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 100, noNaN: true }),
        fc.tuple(
          fc.double({ min: -1e4, max: 1e4, noNaN: true }),
          fc.double({ min: -1e4, max: 1e4, noNaN: true }),
        ),
        fc.tuple(
          fc.double({ min: -1e3, max: 1e3, noNaN: true }),
          fc.double({ min: -1e3, max: 1e3, noNaN: true }),
        ),
        (zoom, [ox, oy], [x, y]) => {
          const view = { zoom, offset: vec2(ox, oy) };
          const back = screenToWorld(view, worldToScreen(view, vec2(x, y)));
          expect(back.x).toBeCloseTo(x, 6);
          expect(back.y).toBeCloseTo(y, 6);
        },
      ),
    );
  });
});
