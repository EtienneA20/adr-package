import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createArcPath, createCirclePath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind, samplePath } from "../../path";
import { arcPathArbitrary, maxArcDeviation, sequentialIds } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2, vec2Distance } from "../../vector";
import { insertAnchor } from "../insert-anchor";
import { removeAnchor } from "./remove-anchor";

const polyline = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)], {
  closed: false,
  createId: sequentialIds(),
});

describe("removeAnchor", () => {
  it("relie par une droite les voisines d'un sommet de polygone", () => {
    const { path, remapLocation } = removeAnchor(polyline, "a1");
    expect(path.anchors.map((anchor) => anchor.id)).toEqual(["a0", "a2", "a3"]);
    expect(path.anchors[0]).toMatchObject({ handleOut: vec2(0, 0), kind: EAnchorKind.SHARP });
    const moved = remapLocation({ anchorId: "a1", t: 0 })!;
    expect(samplePath(path, moved).point.x).toBeCloseTo(5, 3);
    expect(samplePath(path, moved).point.y).toBeCloseTo(5, 3);
    expect(remapLocation({ anchorId: "a2", t: 0.5 })).toEqual({ anchorId: "a2", t: 0.5 });
    expect(remapLocation({ anchorId: "a0", t: 0 })).toEqual({ anchorId: "a0", t: 0 });
    expect(remapLocation({ anchorId: "a0", t: 0.5 })?.anchorId).toBe("a0");
  });

  it("annule l'insertion d'une ancre à la précision près", () => {
    const circle = createCirclePath(vec2(0, 0), 30, { createId: sequentialIds() });
    const { path, anchorId } = insertAnchor(circle, { anchorId: "a1", t: 0.4 });
    const restored = removeAnchor(path, anchorId).path;
    for (const t of [0.1, 0.5, 0.9]) {
      const location = { anchorId: "a1", t };
      expect(
        vec2Distance(samplePath(restored, location).point, samplePath(circle, location).point),
      ).toBeLessThan(0.01);
    }
    expect(restored.anchors[1]?.kind).toBe(EAnchorKind.SMOOTH);
  });

  it("retire les extrémités d'un tracé ouvert avec leur segment", () => {
    const first = removeAnchor(polyline, "a0");
    expect(first.path.anchors.map((anchor) => anchor.id)).toEqual(["a1", "a2", "a3"]);
    expect(first.remapLocation({ anchorId: "a0", t: 0.5 })).toBeUndefined();
    expect(first.remapLocation({ anchorId: "a1", t: 0.5 })).toEqual({ anchorId: "a1", t: 0.5 });
    const last = removeAnchor(polyline, "a3");
    expect(last.remapLocation({ anchorId: "a3", t: 0 })).toBeUndefined();
    expect(last.remapLocation({ anchorId: "a2", t: 0.5 })).toBeUndefined();
    expect(last.remapLocation({ anchorId: "a2", t: 0 })).toEqual({ anchorId: "a2", t: 0 });
  });

  it("retire l'origine d'arc de la nouvelle dernière ancre", () => {
    const arc = createArcPath(
      { center: vec2(0, 0), radius: 50, startAngle: 0, sweepAngle: Math.PI },
      { createId: sequentialIds() },
    );
    const { path } = removeAnchor(arc, arc.anchors.at(-1)!.id);
    expect(path.anchors.at(-1)?.arc).toBeUndefined();
    expect(maxArcDeviation(path)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE);
  });

  it("garde des origines d'arc valides", async () => {
    await fc.assert(
      fc.property(arcPathArbitrary(), fc.nat(), (path, rank) => {
        fc.pre(path.anchors.length > 3);
        const { path: next } = removeAnchor(path, path.anchors[rank % path.anchors.length]!.id);
        expect(maxArcDeviation(next)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
      }),
      { numRuns: 60 },
    );
  });

  it("garde au moins trois ancres à un contour fermé", () => {
    const triangle = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(0, 10)], {
      createId: sequentialIds(),
    });
    expect(() => removeAnchor(triangle, "a0")).toThrow("au moins trois ancres");
  });

  it("lève INVALID_PATH sous deux ancres et ANCHOR_NOT_FOUND pour une ancre absente", () => {
    const pair = createPolylinePath([vec2(0, 0), vec2(1, 0)], {
      closed: false,
      createId: sequentialIds(),
    });
    expect(() => removeAnchor(pair, "a0")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
    expect(() => removeAnchor(polyline, "zz")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
