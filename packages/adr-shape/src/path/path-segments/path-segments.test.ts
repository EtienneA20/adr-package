import { describe, expect, it } from "vitest";

import { createAnchor, createPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { pathSegment, pathSegments, segmentCount } from "./path-segments";

const POINTS = [vec2(0, 0), vec2(10, 0), vec2(10, 10)];

describe("segmentCount", () => {
  it("compte n segments fermés, n − 1 ouverts, 0 sans ancre", () => {
    expect(segmentCount(createPolylinePath(POINTS, { createId: sequentialIds() }))).toBe(3);
    expect(
      segmentCount(createPolylinePath(POINTS, { createId: sequentialIds(), closed: false })),
    ).toBe(2);
    expect(segmentCount(createPath([], true))).toBe(0);
  });
});

describe("pathSegments", () => {
  it("convertit les poignées relatives en points absolus et ferme le tracé", () => {
    const path = createPath(
      [
        createAnchor(vec2(0, 0), { id: "a", handleOut: vec2(0, 5) }),
        createAnchor(vec2(10, 0), { id: "b", handleIn: vec2(0, 5) }),
      ],
      true,
    );
    expect(pathSegments(path)).toEqual([
      { p0: vec2(0, 0), p1: vec2(0, 5), p2: vec2(10, 5), p3: vec2(10, 0) },
      { p0: vec2(10, 0), p1: vec2(10, 0), p2: vec2(0, 0), p3: vec2(0, 0) },
    ]);
  });

  it("renvoie le même tableau pour le même tracé (cache)", () => {
    const path = createPolylinePath(POINTS, { createId: sequentialIds() });
    expect(pathSegments(path)).toBe(pathSegments(path));
  });
});

describe("pathSegment", () => {
  const open = createPolylinePath(POINTS, { createId: sequentialIds(), closed: false });

  it("renvoie le segment qui part de l'ancre", () => {
    expect(pathSegment(open, "a1").p3).toEqual(vec2(10, 10));
  });

  it("lève INVALID_PATH pour la dernière ancre d'un tracé ouvert", () => {
    expect(() => pathSegment(open, "a2")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre inconnue", () => {
    expect(() => pathSegment(open, "x")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
