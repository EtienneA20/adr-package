import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { applyToPoint, IDENTITY_MATRIX } from "../../transform";
import { vec2 } from "../../vector";
import { parseTransform } from "./svg-transform";

/** Image d'un point, arrondie au nanomètre. */
const image = (transform: string, x: number, y: number) => {
  const point = applyToPoint(parseTransform(transform), vec2(x, y));
  return { x: Math.round(point.x * 1e9) / 1e9 + 0, y: Math.round(point.y * 1e9) / 1e9 + 0 };
};

describe("parseTransform", () => {
  it("renvoie l'identité sans attribut ou pour un attribut vide", () => {
    expect(parseTransform(undefined)).toBe(IDENTITY_MATRIX);
    expect(parseTransform("  ")).toEqual(IDENTITY_MATRIX);
  });

  it("lit chaque fonction", () => {
    expect(parseTransform("matrix(1,2,3,4,5,6)")).toEqual({ a: 1, b: 2, c: 3, d: 4, e: 5, f: 6 });
    expect(image("translate(5)", 1, 1)).toEqual({ x: 6, y: 1 });
    expect(image("translate(5 -2)", 1, 1)).toEqual({ x: 6, y: -1 });
    expect(image("scale(2)", 1, 3)).toEqual({ x: 2, y: 6 });
    expect(image("scale(2, -1)", 1, 3)).toEqual({ x: 2, y: -3 });
    expect(image("rotate(90)", 1, 0)).toEqual({ x: 0, y: 1 });
    expect(image("rotate(90 10 10)", 11, 10)).toEqual({ x: 10, y: 11 });
    expect(image("skewX(45)", 0, 1)).toEqual({ x: 1, y: 1 });
    expect(image("skewY(45)", 1, 0)).toEqual({ x: 1, y: 1 });
  });

  it("compose de gauche à droite : la dernière fonction s'applique en premier", () => {
    expect(image("translate(10,0) scale(2)", 1, 1)).toEqual({ x: 12, y: 2 });
    expect(image(" scale(2) ,translate(10 0) ", 1, 1)).toEqual({ x: 22, y: 2 });
  });

  it.each([
    "scale",
    "scale(1",
    "foo(1)",
    "matrix(1 2 3)",
    "rotate(1 2)",
    "translate()",
    "translate(a)",
    "scale(1) x",
  ])("refuse %j (INVALID_SVG)", (text) => {
    expect(() => parseTransform(text)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_SVG }),
    );
  });
});
