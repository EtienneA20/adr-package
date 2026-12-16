import { describe, expect, it } from "vitest";

import {
  createCirclePath,
  createContour,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { polygonArea } from "../../polygon";
import { vec2 } from "../../vector";
import { contourLoops, pathLoop } from "./contour-loops";

describe("contourLoops", () => {
  it("oriente l'extérieur dans le sens trigonométrique et les trous dans le sens horaire", () => {
    const outer = createPolylinePath([vec2(0, 0), vec2(0, 50), vec2(80, 50), vec2(80, 0)]);
    const hole = createCirclePath(vec2(40, 25), 5);
    const [first, second] = contourLoops(createContour(outer, [hole]), 0.01);
    expect(polygonArea(first ?? [])).toBeCloseTo(4000, 9);
    expect(polygonArea(second ?? [])).toBeLessThan(0);
  });

  it("retire les points consécutifs confondus, y compris à la fermeture", () => {
    const path = createPolylinePath([
      vec2(0, 0),
      vec2(10, 0),
      vec2(10, 0),
      vec2(10, 10),
      vec2(0, 0),
    ]);
    expect(pathLoop(path, 0.01, true)).toEqual([vec2(0, 0), vec2(10, 0), vec2(10, 10)]);
    const square = createRectanglePath(vec2(0, 0), 10, 10);
    expect(pathLoop(square, 0.01, false)).toHaveLength(4);
  });
});
