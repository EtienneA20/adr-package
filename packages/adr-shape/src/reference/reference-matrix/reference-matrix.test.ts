import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { applyToPoint } from "../../transform";
import { vec2, vec2Distance } from "../../vector";
import { createReferenceImage } from "../create-reference-image";
import { referenceMatrix } from "./reference-matrix";

describe("referenceMatrix", () => {
  it("envoie le coin inférieur gauche de l'image sur la position et retourne l'axe y", () => {
    const reference = createReferenceImage(
      "x",
      { width: 200, height: 100 },
      {
        id: "r",
        position: vec2(10, 20),
        scale: 0.5,
      },
    );
    const matrix = referenceMatrix(reference);
    expect(applyToPoint(matrix, vec2(0, 100))).toEqual(vec2(10, 20));
    expect(applyToPoint(matrix, vec2(0, 0))).toEqual(vec2(10, 70));
    expect(applyToPoint(matrix, vec2(200, 100))).toEqual(vec2(110, 20));
  });

  it("tourne l'image autour de son coin inférieur gauche", () => {
    const reference = createReferenceImage(
      "x",
      { width: 10, height: 10 },
      {
        id: "r",
        position: vec2(1, 1),
        rotation: Math.PI / 2,
        scale: 1,
      },
    );
    const corner = applyToPoint(referenceMatrix(reference), vec2(10, 10));
    expect(corner.x).toBeCloseTo(1, 12);
    expect(corner.y).toBeCloseTo(11, 12);
  });

  it("multiplie les distances par l'échelle (propriété)", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 10, noNaN: true }),
        fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
        fc.tuple(fc.integer({ min: 0, max: 500 }), fc.integer({ min: 0, max: 500 })),
        fc.tuple(fc.integer({ min: 0, max: 500 }), fc.integer({ min: 0, max: 500 })),
        (scale, rotation, [ax, ay], [bx, by]) => {
          const reference = createReferenceImage(
            "x",
            { width: 500, height: 500 },
            {
              id: "r",
              scale,
              rotation,
            },
          );
          const matrix = referenceMatrix(reference);
          const a = vec2(ax, ay);
          const b = vec2(bx, by);
          const world = vec2Distance(applyToPoint(matrix, a), applyToPoint(matrix, b));
          expect(world).toBeCloseTo(vec2Distance(a, b) * scale, 6);
        },
      ),
    );
  });
});
