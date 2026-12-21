import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds, starPathArbitrary } from "../../test-utils";
import { type IVec2, vec2, vec2Distance } from "../../vector";
import type { IPath } from "../path-model";
import { samplePath } from "../sample-path";
import { flattenPath } from "./flatten-path";

/** Déplace une ancre en gardant toutes les autres (mêmes objets), comme le fera l'édition. */
function moveAnchorForTest(path: IPath, index: number, position: IVec2): IPath {
  const anchors = path.anchors.map((anchor, i) => (i === index ? { ...anchor, position } : anchor));
  return { ...path, anchors };
}

describe("flattenPath", () => {
  it("garde les sommets d'un polygone fermé sans répéter le premier", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
      createId: sequentialIds(),
    });
    const flattened = flattenPath(path);
    expect(flattened.points).toEqual([vec2(0, 0), vec2(10, 0), vec2(10, 10)]);
    expect(flattened.locations).toEqual([
      { anchorId: "a0", t: 0 },
      { anchorId: "a1", t: 0 },
      { anchorId: "a2", t: 0 },
    ]);
    expect(flattened.closed).toBe(true);
  });

  it("termine un tracé ouvert par sa dernière ancre", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0)], {
      createId: sequentialIds(),
      closed: false,
    });
    expect(flattenPath(path)).toEqual({
      points: [vec2(0, 0), vec2(10, 0)],
      locations: [
        { anchorId: "a0", t: 0 },
        { anchorId: "a1", t: 0 },
      ],
      closed: false,
    });
  });

  it("place chaque point à sa position déclarée", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), (path) => {
        const { points, locations } = flattenPath(path, { tolerance: 0.05 });
        points.forEach((point, index) => {
          expect(vec2Distance(point, samplePath(path, locations[index]!).point)).toBeLessThan(1e-9);
        });
      }),
    );
  });

  it("densifie un cercle selon la tolérance", () => {
    const circle = createCirclePath(vec2(0, 0), 50, { createId: sequentialIds() });
    expect(flattenPath(circle, { tolerance: 0.001 }).points.length).toBeGreaterThan(
      flattenPath(circle, { tolerance: 0.1 }).points.length,
    );
  });

  it("réutilise l'aplatissement des segments inchangés", () => {
    const path = createCirclePath(vec2(0, 0), 50, { createId: sequentialIds() });
    const before = flattenPath(path).points;
    const moved = moveAnchorForTest(path, 2, vec2(0, 60));
    const after = flattenPath(moved).points;
    // Point intérieur du premier segment (ancres 0 → 1, inchangées) : même objet, donc lu en cache.
    expect(after[1]).toBe(before[1]);
    expect(after[1]).not.toBe(after[0]);
  });

  it("renvoie une polyligne vide pour un tracé sans ancre", () => {
    expect(flattenPath({ anchors: [], closed: false }).points).toEqual([]);
  });

  it("refuse une tolérance nulle", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(1, 0)], { createId: sequentialIds() });
    expect(() => flattenPath(path, { tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
