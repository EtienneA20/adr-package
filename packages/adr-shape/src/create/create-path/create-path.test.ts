import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { vec2 } from "../../vector";
import { createAnchor } from "../create-anchor";
import { createContour, createPath } from "./create-path";

const A = createAnchor(vec2(0, 0), { id: "a" });
const B = createAnchor(vec2(10, 0), { id: "b" });
const C = createAnchor(vec2(0, 10), { id: "c" });

describe("createPath", () => {
  it("assemble les ancres", () => {
    expect(createPath([A, B], false)).toEqual({ anchors: [A, B], closed: false });
  });

  it("refuse deux ancres de même identifiant", () => {
    expect(() => createPath([A, A], true)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});

describe("createContour", () => {
  const outer = createPath([A, B, C], true);

  it("assemble l'extérieur et les trous (aucun par défaut)", () => {
    expect(createContour(outer)).toEqual({ outer, holes: [] });
  });

  it("refuse un extérieur ouvert", () => {
    expect(() => createContour(createPath([A, B, C], false))).toThrow(
      "Le tracé extérieur doit être fermé.",
    );
  });

  it("refuse un trou ouvert en le désignant", () => {
    const hole = createPath([createAnchor(vec2(1, 1), { id: "h" })], false);
    expect(() => createContour(outer, [hole])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH, details: { pathIndex: 1 } }),
    );
  });

  it("refuse un identifiant présent à la fois dans l'extérieur et un trou", () => {
    const hole = createPath([createAnchor(vec2(1, 1), { id: "a" })], true);
    expect(() => createContour(outer, [hole])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
