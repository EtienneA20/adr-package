import { describe, expect, it } from "vitest";

import { createArcPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { signedArea } from "../../measure";
import { maxArcDeviation, sequentialIds } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { mirrorComplete } from "./mirror-complete";

const yAxis = { point: vec2(0, 0), direction: vec2(0, 1) };

describe("mirrorComplete", () => {
  it("complète un demi-polygone par son symétrique", () => {
    const half = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)], {
      closed: false,
      createId: sequentialIds(),
    });
    const full = mirrorComplete(half, yAxis, { createId: sequentialIds("m") });
    expect(full.closed).toBe(true);
    expect(full.anchors.map((a) => a.id)).toEqual(["a0", "a1", "a2", "a3", "m0", "m1"]);
    expect(full.anchors.map((a) => a.position)).toEqual([
      vec2(0, 0),
      vec2(10, 0),
      vec2(10, 10),
      vec2(0, 10),
      vec2(-10, 10),
      vec2(-10, 0),
    ]);
    expect(signedArea(full)).toBeCloseTo(200, 12);
  });

  it("complète un demi-cercle en cercle aux arcs valides", () => {
    const half = createArcPath({
      center: vec2(0, 0),
      radius: 20,
      startAngle: -Math.PI / 2,
      sweepAngle: Math.PI,
    });
    const full = mirrorComplete(half, yAxis);
    expect(signedArea(full)).toBeCloseTo(400 * Math.PI, 0);
    expect(full.anchors.every((anchor) => anchor.arc)).toBe(true);
    expect(maxArcDeviation(full)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
  });

  it("lève INVALID_PATH pour un demi-tracé fermé, trop court ou hors de l'axe", () => {
    const off = createPolylinePath([vec2(1, 0), vec2(10, 0), vec2(0, 10)], { closed: false });
    for (const path of [
      createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(0, 10)]),
      createPolylinePath([vec2(0, 0)], { closed: false }),
      off,
      createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(1, 10)], { closed: false }),
    ]) {
      expect(() => mirrorComplete(path, yAxis)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
      );
    }
  });

  it("lève INVALID_ARGUMENT pour un axe sans direction", () => {
    const half = createPolylinePath([vec2(0, 0), vec2(0, 10)], { closed: false });
    expect(() => mirrorComplete(half, { point: vec2(0, 0), direction: vec2(0, 0) })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
