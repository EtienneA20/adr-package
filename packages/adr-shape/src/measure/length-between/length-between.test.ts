import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { edgeRangeLength, lengthBetween } from "./length-between";

/** Carré de 10 mm, ancres a0 (0, 0), a1 (10, 0), a2 (10, 10), a3 (0, 10). */
const square = createRectanglePath(vec2(0, 0), 10, 10, { createId: sequentialIds() });
const open = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
  closed: false,
  createId: sequentialIds("o"),
});

describe("lengthBetween", () => {
  it("mesure une portion d'un seul segment", () => {
    // Poignées nulles : le paramètre n'est pas proportionnel à la longueur, sauf au milieu.
    expect(lengthBetween(square, { anchorId: "a1", t: 0 }, { anchorId: "a1", t: 0.5 })).toBeCloseTo(
      5,
      10,
    );
    expect(
      lengthBetween(square, { anchorId: "a1", t: 0.25 }, { anchorId: "a1", t: 0.75 }),
    ).toBeCloseTo(6.875, 10);
  });

  it("traverse plusieurs segments", () => {
    expect(
      lengthBetween(square, { anchorId: "a0", t: 0.5 }, { anchorId: "a2", t: 0.5 }),
    ).toBeCloseTo(20, 10);
  });

  it("passe par la fermeture d'un tracé fermé", () => {
    expect(
      lengthBetween(square, { anchorId: "a3", t: 0.5 }, { anchorId: "a0", t: 0.5 }),
    ).toBeCloseTo(10, 10);
    expect(lengthBetween(square, { anchorId: "a1", t: 0.5 }, { anchorId: "a1", t: 0 })).toBeCloseTo(
      35,
      10,
    );
  });

  it("vaut 0 entre deux positions confondues", () => {
    expect(lengthBetween(square, { anchorId: "a2", t: 0.3 }, { anchorId: "a2", t: 0.3 })).toBe(0);
  });

  it("accepte la dernière ancre d'un tracé ouvert", () => {
    expect(lengthBetween(open, { anchorId: "o0", t: 0 }, { anchorId: "o2", t: 0 })).toBeCloseTo(
      20,
      10,
    );
  });

  it("lève INVALID_ARGUMENT quand l'arrivée précède le départ sur un tracé ouvert", () => {
    expect(() => lengthBetween(open, { anchorId: "o1", t: 0 }, { anchorId: "o0", t: 0.5 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("lève INVALID_ARGUMENT pour une précision non positive", () => {
    expect(() =>
      lengthBetween(square, { anchorId: "a0", t: 0 }, { anchorId: "a1", t: 0 }, { precision: 0 }),
    ).toThrow("precision");
  });
});

describe("edgeRangeLength", () => {
  const hole = createRectanglePath(vec2(2, 2), 2, 2, { createId: sequentialIds("h") });
  const contour = createContour(square, [hole]);

  it("mesure une plage de bord", () => {
    const range = { name: "bas", start: { anchorId: "a0", t: 0 }, end: { anchorId: "a1", t: 0.5 } };
    expect(edgeRangeLength(contour, range)).toBeCloseTo(15, 10);
  });

  it("mesure une plage sur un trou", () => {
    const range = { name: "trou", start: { anchorId: "h0", t: 0 }, end: { anchorId: "h2", t: 0 } };
    expect(edgeRangeLength(contour, range)).toBeCloseTo(4, 10);
  });

  it("lève ANCHOR_NOT_FOUND pour une extrémité absente", () => {
    const missingStart = {
      name: "x",
      start: { anchorId: "zz", t: 0 },
      end: { anchorId: "a1", t: 0 },
    };
    const missingEnd = {
      name: "x",
      start: { anchorId: "a0", t: 0 },
      end: { anchorId: "zz", t: 0 },
    };
    expect(() => edgeRangeLength(contour, missingStart)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.ANCHOR_NOT_FOUND,
        details: { anchorId: "zz", range: "x" },
      }),
    );
    expect(() => edgeRangeLength(contour, missingEnd)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });

  it("lève INVALID_ARGUMENT quand les extrémités sont sur deux tracés", () => {
    const range = { name: "x", start: { anchorId: "a0", t: 0 }, end: { anchorId: "h1", t: 0 } };
    expect(() => edgeRangeLength(contour, range)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
