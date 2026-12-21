import { describe, expect, it } from "vitest";

import { createArcPath, createPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { signedArea } from "../../measure";
import { samplePath, type IPath } from "../../path";
import { maxArcDeviation, sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { reversePath } from "../reverse-path";
import { filletCorner } from "./fillet-corner";

const SQUARE = square("a", vec2(0, 0), 10);

/** Demi-disque fermé : un coin entre un arc et son diamètre. */
const HALF_DISK: IPath = createPath(
  createArcPath(
    { center: vec2(0, 0), radius: 10, startAngle: 0, sweepAngle: Math.PI },
    { createId: sequentialIds("d") },
  ).anchors,
  true,
);

/**
 * Plus grand changement de direction aux ancres d'un tracé fermé.
 *
 * @param path - Tracé.
 * @param except - Ancres laissées en coin.
 * @returns Le sinus du plus grand virage.
 */
function sharpestTurn(path: IPath, except: readonly string[]): number {
  return Math.max(
    ...path.anchors.map(({ id }, index) => {
      if (except.includes(id)) return 0;
      const before = path.anchors.at(index - 1)!;
      const from = samplePath(path, { anchorId: before.id, t: 1 }).tangent;
      const to = samplePath(path, { anchorId: id, t: 0 }).tangent;
      return Math.abs(from.x * to.y - from.y * to.x);
    }),
  );
}

describe("filletCorner", () => {
  it.each(["a0", "a1", "a3"])("arrondit le coin droit %s par un quart de cercle exact", (id) => {
    const { path } = filletCorner(SQUARE, id, 3, { createId: sequentialIds("n") });
    expect(signedArea(path)).toBeCloseTo(100 - 9 * (1 - Math.PI / 4), 2);
    expect(maxArcDeviation(path)).toBeLessThan(0.001);
    expect(sharpestTurn(path, ["a0", "a1", "a2", "a3"])).toBeLessThan(1e-9);
    const arcs = path.anchors.flatMap(({ arc }) => arc ?? []);
    expect(arcs.reduce((sum, arc) => sum + arc.sweepAngle, 0)).toBeCloseTo(Math.PI / 2, 9);
    expect(arcs[0]?.radius).toBe(3);
  });

  it("arrondit aussi un coin rentrant et un tracé horaire", () => {
    const clockwise = reversePath(SQUARE);
    const { path } = filletCorner(clockwise, "a2", 3);
    expect(signedArea(path)).toBeCloseTo(-(100 - 9 * (1 - Math.PI / 4)), 2);
  });

  it("raccorde une droite et une courbe, tangent aux deux", () => {
    const corner = HALF_DISK.anchors[0]!.id;
    const { path } = filletCorner(HALF_DISK, corner, 2);
    const others = [HALF_DISK.anchors.at(-1)!.id];
    expect(sharpestTurn(path, others)).toBeLessThan(1e-6);
    expect(signedArea(path)).toBeLessThan(signedArea(HALF_DISK));
    expect(maxArcDeviation(path)).toBeLessThan(0.002);
  });

  it("va jusqu'au bout des côtés, sans ancre en double", () => {
    const first = filletCorner(SQUARE, "a1", 10).path;
    expect(first.anchors.map(({ id }) => id)).toEqual(expect.arrayContaining(["a0", "a2", "a3"]));
    expect(signedArea(first)).toBeCloseTo((100 * Math.PI) / 4, 1);
  });

  it("reporte les positions des deux côtés et de la partie coupée", () => {
    const { path, remapLocation } = filletCorner(SQUARE, "a1", 2);
    const pointOf = (anchorId: string, t: number) => {
      const location = remapLocation({ anchorId, t });
      return location && samplePath(path, location).point;
    };
    expect(pointOf("a0", 0)).toEqual(vec2(0, 0));
    expect(pointOf("a0", 0.5)?.x).toBeCloseTo(5, 3);
    expect(pointOf("a1", 0.5)?.y).toBeCloseTo(5, 3);
    expect(pointOf("a3", 0)).toEqual(vec2(0, 10));
    const offset = 2 - Math.SQRT2;
    expect(pointOf("a1", 0)?.x).toBeCloseTo(10 - offset, 2);
    expect(pointOf("a0", 0.95)?.x).toBeGreaterThan(8);
  });

  it("refuse un rayon trop grand, une ancre sans virage et une extrémité", () => {
    const invalid = expect.objectContaining({
      code: EShapeErrorCode.INVALID_ARGUMENT,
    }) as unknown;
    expect(() => filletCorner(SQUARE, "a1", 10.5)).toThrow(invalid);
    expect(() => filletCorner(SQUARE, "a1", 0)).toThrow(invalid);
    expect(() => filletCorner(HALF_DISK, HALF_DISK.anchors[0]!.id, 40)).toThrow(invalid);
    const line = createPolylinePath([vec2(0, 0), vec2(5, 0), vec2(10, 0)], {
      closed: false,
      createId: sequentialIds(),
    });
    expect(() => filletCorner(line, "a1", 1)).toThrow("n'est pas un coin");
    expect(() => filletCorner(line, "a0", 1)).toThrow("extrémité");
    expect(() => filletCorner(line, "a2", 1)).toThrow("extrémité");
    expect(() => filletCorner(SQUARE, "zz", 1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
