import { describe, expect, it } from "vitest";

import { dimensionDocument } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import {
  pointsBounds,
  svgDimensionGroup,
  svgDimensionPoints,
  svgDimensions,
} from "./svg-dimensions";

const document = dimensionDocument();
const style = { decimals: 3, stroke: "#123", strokeWidth: 0.2, fontSize: 2 };

describe("svgDimensions", () => {
  it("garde les cotes dont toutes les pièces sont exportées, avec leur texte", () => {
    const dimensions = svgDimensions(document, new Set(["a", "c"]), ELengthUnit.CENTIMETER);
    expect(dimensions.map(({ dimension }) => dimension.id)).toEqual([
      "longueur",
      "jeu",
      "bord",
      "largeur",
      "rayon",
    ]);
    expect(dimensions[0]?.text).toBe("1 cm");
  });
});

describe("svgDimensionPoints", () => {
  it("réserve la place du texte autour de son ancrage", () => {
    const [longueur] = svgDimensions(document, new Set(["a"]), ELengthUnit.MILLIMETER);
    const points = svgDimensionPoints(longueur ? [longueur] : [], 2);
    const bounds = pointsBounds(points);
    // Texte « 10 mm » : 5 caractères, demi-largeur 0,6 × 2 × 5 / 2 = 3 mm.
    expect(bounds).toEqual({ minX: 20, minY: -8, maxX: 30, maxY: 0 });
    expect(svgDimensionPoints([], 2)).toEqual([]);
  });
});

describe("pointsBounds", () => {
  it("encadre des points", () => {
    expect(pointsBounds([vec2(1, 5), vec2(-2, 3)])).toEqual({
      minX: -2,
      minY: 3,
      maxX: 1,
      maxY: 5,
    });
  });
});

describe("svgDimensionGroup", () => {
  it("n'écrit rien sans cote et échappe identifiants et textes", () => {
    expect(svgDimensionGroup([], (p) => p, style)).toEqual([]);
    const [item] = svgDimensions(document, new Set(["a"]), ELengthUnit.MILLIMETER);
    const escaped = item && { ...item, dimension: { ...item.dimension, id: 'a"b' }, text: "<1>" };
    const lines = svgDimensionGroup(escaped ? [escaped] : [], (p) => p, style);
    expect(lines.join("\n")).toContain('data-dimension="a&quot;b"');
    expect(lines.join("\n")).toContain(">&lt;1&gt;</text>");
    expect(lines[0]).toContain('stroke="#123" stroke-width="0.2" font-size="2"');
  });
});
