import { describe, expect, it } from "vitest";

import { createEdgeCoordinates } from "./edge-coordinates";

const open = {
  points: [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 20 },
  ],
  closed: false,
};

const square = {
  points: [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ],
  closed: true,
};

describe("createEdgeCoordinates", () => {
  it("donne la distance et l'abscisse curviligne du pied le long d'une polyligne ouverte", () => {
    const coordinates = createEdgeCoordinates([open], 5);
    expect(coordinates(4, 2)).toEqual({ distance: 2, abscissa: 4, period: 0, inside: true });
    expect(coordinates(8, 7)).toEqual({ distance: 2, abscissa: 17, period: 0, inside: true });
  });

  it("signale un point au-delà d'une extrémité, même après un côté nul", () => {
    const coordinates = createEdgeCoordinates([open], 5);
    expect(coordinates(-2, 1)).toMatchObject({ abscissa: 0, inside: false });
    expect(coordinates(11, 22)).toMatchObject({ abscissa: 30, inside: false });
    expect(coordinates(12, 1)?.inside).toBe(true);
  });

  it("donne une abscisse périodique sur une polyligne fermée", () => {
    const coordinates = createEdgeCoordinates([square], 5);
    expect(coordinates(1, 5)).toEqual({ distance: 1, abscissa: 35, period: 40, inside: true });
    expect(coordinates(-1, 5)).toMatchObject({ abscissa: 35, inside: true });
    expect(coordinates(0.5, 1)).toMatchObject({ distance: 0.5, abscissa: 39 });
  });

  it("ne donne rien à cutoff et au-delà, ni sans côté", () => {
    expect(createEdgeCoordinates([square], 5)(5, 5)).toBeUndefined();
    expect(
      createEdgeCoordinates([{ points: [{ x: 0, y: 0 }], closed: false }], 5)(0, 0),
    ).toBeUndefined();
  });
});
