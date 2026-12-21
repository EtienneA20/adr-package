import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind } from "../../path";
import { arcPathArbitrary, maxArcDeviation, sequentialIds } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { smoothAnchors } from "./smooth-anchors";

const points = [vec2(0, 0), vec2(6, 0), vec2(6, 6), vec2(0, 6)];

describe("smoothAnchors", () => {
  it("donne des poignées de Catmull-Rom aux ancres choisies", () => {
    const path = createPolylinePath(points, { createId: sequentialIds() });
    const next = smoothAnchors(path, ["a1"]);
    expect(next.anchors[1]).toMatchObject({
      handleOut: vec2(1, 1),
      handleIn: vec2(-1, -1),
      kind: EAnchorKind.SMOOTH,
    });
    expect(next.anchors[0]).toBe(path.anchors[0]);
  });

  it("referme le voisinage sur un tracé fermé et prend l'ancre elle-même aux bouts d'un tracé ouvert", () => {
    const closed = smoothAnchors(createPolylinePath(points, { createId: sequentialIds() }), ["a0"]);
    expect(closed.anchors[0]?.handleOut).toEqual(vec2(1, -1));
    const open = smoothAnchors(
      createPolylinePath(points, { closed: false, createId: sequentialIds() }),
      ["a0", "a3"],
    );
    expect(open.anchors[0]?.handleOut).toEqual(vec2(1, 0));
    expect(open.anchors[3]?.handleOut).toEqual(vec2(-1, 0));
  });

  it("garde des origines d'arc valides", async () => {
    await fc.assert(
      fc.property(arcPathArbitrary(), fc.nat(), (path, rank) => {
        const next = smoothAnchors(path, [path.anchors[rank % path.anchors.length]!.id]);
        expect(maxArcDeviation(next)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
      }),
    );
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => smoothAnchors(createPolylinePath(points), ["zz"])).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
