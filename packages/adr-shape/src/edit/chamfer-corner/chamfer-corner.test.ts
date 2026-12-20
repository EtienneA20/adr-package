import { describe, expect, it } from "vitest";

import { createArcPath, createPath } from "../../create";
import { pathLength, signedArea } from "../../measure";
import { sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { chamferCorner } from "./chamfer-corner";

const SQUARE = square("a", vec2(0, 0), 10);

/** Demi-disque fermé : un coin entre un arc et son diamètre. */
const HALF_DISK = createPath(
  createArcPath(
    { center: vec2(0, 0), radius: 10, startAngle: 0, sweepAngle: Math.PI },
    { createId: sequentialIds("d") },
  ).anchors,
  true,
);

describe("chamferCorner", () => {
  it("coupe le coin par une droite, sans poignée", () => {
    const { path } = chamferCorner(SQUARE, "a2", 2, { createId: sequentialIds("n") });
    expect(signedArea(path)).toBeCloseTo(98, 9);
    expect(path.anchors).toHaveLength(5);
    expect(path.anchors.every(({ handleIn, handleOut }) => !handleIn.x && !handleOut.y)).toBe(true);
    expect(new Set(path.anchors.map(({ kind }) => kind))).toEqual(new Set(["sharp"]));
    expect(pathLength(path)).toBeCloseTo(36 + 2 * Math.SQRT2, 6);
  });

  it("garde les ancres voisines quand le chanfrein prend les deux côtés entiers", () => {
    const { path, remapLocation } = chamferCorner(SQUARE, "a2", 10);
    expect(path.anchors.map(({ id }) => id)).toEqual(["a0", "a1", "a3"]);
    expect(remapLocation({ anchorId: "a0", t: 0.3 })).toEqual({ anchorId: "a0", t: 0.3 });
  });

  it("coupe un coin courbe et refuse une distance qui dépasse un côté", () => {
    const corner = HALF_DISK.anchors[0]!.id;
    expect(signedArea(chamferCorner(HALF_DISK, corner, 3).path)).toBeLessThan(50 * Math.PI);
    expect(() => chamferCorner(SQUARE, "a1", 11)).toThrow("trop grand");
    expect(() => chamferCorner(SQUARE, "a1", -1)).toThrow("strictement positif");
  });
});
