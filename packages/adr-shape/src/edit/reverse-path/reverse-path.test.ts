import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createArcPath, createContour } from "../../create";
import { pathLength, signedArea } from "../../measure";
import {
  arcPathArbitrary,
  maxArcDeviation,
  polygon,
  sequentialIds,
  square,
} from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { normalizeOrientation, reversePath } from "./reverse-path";

describe("reversePath", () => {
  it("inverse le sens sans changer la forme et garde les arcs valides", async () => {
    await fc.assert(
      fc.property(arcPathArbitrary(), (path) => {
        const reversed = reversePath(path);
        expect(pathLength(reversed)).toBeCloseTo(pathLength(path), 6);
        const [after, before] = path.closed ? [signedArea(reversed), -signedArea(path)] : [0, 0];
        expect(after).toBeCloseTo(before, 6);
        expect(reversed.anchors.filter((a) => a.arc)).toHaveLength(
          path.anchors.filter((a) => a.arc).length,
        );
        expect(maxArcDeviation(reversed)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
      }),
    );
  });

  it("échange les poignées et ne laisse pas d'arc sur la nouvelle dernière ancre", () => {
    const arc = createArcPath(
      { center: vec2(0, 0), radius: 10, startAngle: 0, sweepAngle: 1 },
      { createId: sequentialIds() },
    );
    const reversed = reversePath(arc);
    expect(reversed.anchors.map((a) => a.id)).toEqual(arc.anchors.map((a) => a.id).reverse());
    expect(reversed.anchors[0]?.handleOut).toEqual(arc.anchors.at(-1)?.handleIn);
    expect(reversed.anchors.at(-1)?.arc).toBeUndefined();
  });
});

describe("normalizeOrientation", () => {
  it("oriente l'extérieur dans le sens trigonométrique et les trous dans le sens horaire", () => {
    const contour = createContour(square("o", vec2(0, 0), 10, true), [
      square("h", vec2(2, 2), 2),
      square("k", vec2(5, 5), 2, true),
    ]);
    const normalized = normalizeOrientation(contour);
    expect(signedArea(normalized.outer)).toBeGreaterThan(0);
    expect(normalized.holes.every((hole) => signedArea(hole) < 0)).toBe(true);
    expect(normalized.holes[1]).toBe(contour.holes[1]);
  });

  it("laisse un tracé d'aire nulle tel quel", () => {
    const flat = polygon("o", [vec2(0, 0), vec2(5, 0), vec2(10, 0)]);
    expect(normalizeOrientation({ outer: flat, holes: [] }).outer).toBe(flat);
  });
});
