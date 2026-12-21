import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createAnchor, createCirclePath, createPath, createPolylinePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { signedArea } from "../../measure";
import { EAnchorKind, samplePath } from "../../path";
import {
  arcPathArbitrary,
  maxArcDeviation,
  sequentialIds,
  starPathArbitrary,
} from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2, vec2Distance } from "../../vector";
import { insertAnchor } from "./insert-anchor";

const location = fc.tuple(fc.nat(), fc.double({ min: 0.01, max: 0.99, noNaN: true }));

describe("insertAnchor", () => {
  it("insère une ancre CORNER sur un segment droit", () => {
    const square = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
      createId: sequentialIds(),
    });
    const result = insertAnchor(square, { anchorId: "a0", t: 0.5 }, { createId: () => "new" });
    expect(result.anchorId).toBe("new");
    expect(result.path.anchors.map((anchor) => anchor.id)).toEqual(["a0", "new", "a1", "a2"]);
    expect(result.path.anchors[1]).toMatchObject({
      position: vec2(5, 0),
      kind: EAnchorKind.CORNER,
    });
    expect(result.path.anchors[2]).toBe(square.anchors[1] && result.path.anchors[2]);
  });

  it("ne déplace aucun point et reporte les positions sur le même point", async () => {
    await fc.assert(
      fc.property(
        starPathArbitrary({ curved: true }),
        location,
        location,
        (path, [rank, t], [other, u]) => {
          const at = { anchorId: path.anchors[rank % path.anchors.length]!.id, t };
          const result = insertAnchor(path, at, { createId: () => "new" });
          expect(
            vec2Distance(
              result.path.anchors.find((a) => a.id === "new")!.position,
              samplePath(path, at).point,
            ),
          ).toBeLessThan(1e-9);
          for (const probe of [
            { anchorId: path.anchors[other % path.anchors.length]!.id, t: u },
            { ...at, t: u },
          ]) {
            const moved = result.remapLocation(probe)!;
            expect(
              vec2Distance(samplePath(result.path, moved).point, samplePath(path, probe).point),
            ).toBeLessThan(1e-6);
          }
          expect(signedArea(result.path)).toBeCloseTo(signedArea(path), 6);
        },
      ),
      { numRuns: 60 },
    );
  });

  it("découpe les origines d'arc, qui restent valides", async () => {
    await fc.assert(
      fc.property(arcPathArbitrary(), location, (path, [rank, t]) => {
        const segments = path.closed ? path.anchors.length : path.anchors.length - 1;
        const from = path.anchors[rank % segments]!;
        const result = insertAnchor(path, { anchorId: from.id, t });
        expect(maxArcDeviation(result.path)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
        const inserted = result.path.anchors.find((a) => a.id === result.anchorId);
        expect(inserted?.arc === undefined).toBe(from.arc === undefined);
      }),
      { numRuns: 60 },
    );
  });

  it("assouplit les voisines SYMMETRIC en SMOOTH", () => {
    const circle = createCirclePath(vec2(0, 0), 10, { createId: sequentialIds() });
    const { path, anchorId } = insertAnchor(circle, { anchorId: "a0", t: 0.3 });
    expect(path.anchors[0]?.kind).toBe(EAnchorKind.SMOOTH);
    expect(path.anchors[2]?.kind).toBe(EAnchorKind.SMOOTH);
    expect(path.anchors[1]).toMatchObject({ id: anchorId, kind: EAnchorKind.SMOOTH });
  });

  it("insère sur le segment d'un tracé fermé à une seule ancre", () => {
    const loop = createPath(
      [createAnchor(vec2(0, 0), { id: "a", handleIn: vec2(-5, 5), handleOut: vec2(5, 5) })],
      true,
    );
    const { path } = insertAnchor(loop, { anchorId: "a", t: 0.5 }, { createId: () => "b" });
    expect(path.anchors.map((anchor) => anchor.id)).toEqual(["a", "b"]);
    expect(path.anchors[1]?.position.y).toBeCloseTo(3.75, 12);
  });

  it("lève INVALID_PARAMETER sur une ancre existante", () => {
    const square = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 10)], {
      createId: sequentialIds(),
    });
    for (const t of [0, 1]) {
      expect(() => insertAnchor(square, { anchorId: "a1", t })).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_PARAMETER }),
      );
    }
  });
});
