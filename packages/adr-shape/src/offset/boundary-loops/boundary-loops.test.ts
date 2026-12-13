import { describe, expect, it } from "vitest";

import { polygonArea } from "../../polygon";
import { vec2, type IVec2 } from "../../vector";
import { boundaryLoops } from "./boundary-loops";

const square = (x: number, y: number, size: number): IVec2[] => [
  vec2(x, y),
  vec2(x + size, y),
  vec2(x + size, y + size),
  vec2(x, y + size),
];

describe("boundaryLoops", () => {
  it("rend un polygone simple trigonométrique tel quel et écarte un polygone horaire", () => {
    expect(boundaryLoops([square(0, 0, 2)])).toEqual([square(0, 0, 2)]);
    expect(boundaryLoops([square(0, 0, 2).reverse()])).toEqual([]);
  });

  it("donne le contour de l'union de polygones qui se recoupent", () => {
    const loops = boundaryLoops([square(0, 0, 2), square(1, 1, 2)]);
    expect(loops).toHaveLength(1);
    expect(loops[0]).toHaveLength(8);
    expect(polygonArea(loops[0]!)).toBeCloseTo(7, 12);
  });

  it("garde un trou orienté dans le sens horaire", () => {
    const frame = [square(0, 0, 10), square(3, 3, 4).reverse()];
    const areas = boundaryLoops(frame).map((loop) => polygonArea(loop));
    expect(areas.sort((a, b) => a - b)).toEqual([-16, 100]);
  });

  it("sépare deux régions qui se touchent en un sommet", () => {
    const figureEight = [
      vec2(0, 0),
      vec2(1, 0),
      vec2(1, 1),
      vec2(2, 1),
      vec2(2, 2),
      vec2(1, 2),
      vec2(1, 1),
      vec2(0, 1),
    ];
    const loops = boundaryLoops([figureEight]);
    expect(loops).toHaveLength(2);
    expect(loops.map((loop) => polygonArea(loop))).toEqual([1, 1]);
  });
});
