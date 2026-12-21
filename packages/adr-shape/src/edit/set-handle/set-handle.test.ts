import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createAnchor, createPath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind, type IPath } from "../../path";
import { arcPathArbitrary, maxArcDeviation, pointArbitrary } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2 } from "../../vector";
import { EHandleSide } from "../handle-side";
import { setHandle } from "./set-handle";

/**
 * Tracé de trois ancres dont celle du milieu, `m`, est du type donné.
 *
 * @param kind - Type de l'ancre du milieu.
 * @returns Le tracé.
 */
function pathWith(kind: EAnchorKind): IPath {
  const handles =
    kind === EAnchorKind.SHARP ? {} : { handleIn: vec2(-2, 0), handleOut: vec2(4, 0) };
  return createPath(
    [
      createAnchor(vec2(0, 0), { id: "s" }),
      createAnchor(vec2(10, 0), { id: "m", kind, ...handles }),
      createAnchor(vec2(20, 0), { id: "e" }),
    ],
    false,
  );
}

describe("setHandle", () => {
  it("SMOOTH : reporte la direction opposée en gardant la longueur", () => {
    const next = setHandle(pathWith(EAnchorKind.SMOOTH), "m", EHandleSide.OUT, vec2(0, 3));
    expect(next.anchors[1]).toMatchObject({ handleOut: vec2(0, 3), kind: EAnchorKind.SMOOTH });
    expect(next.anchors[1]?.handleIn.x).toBeCloseTo(0, 12);
    expect(next.anchors[1]?.handleIn.y).toBeCloseTo(-2, 12);
  });

  it("SMOOTH : une poignée nulle laisse l'autre intacte", () => {
    const next = setHandle(pathWith(EAnchorKind.SMOOTH), "m", EHandleSide.IN, vec2(0, 0));
    expect(next.anchors[1]?.handleOut).toEqual(vec2(4, 0));
  });

  it("SYMMETRIC : reporte direction et longueur", () => {
    const next = setHandle(pathWith(EAnchorKind.SYMMETRIC), "m", EHandleSide.IN, vec2(-1, 2));
    expect(next.anchors[1]).toMatchObject({ handleIn: vec2(-1, 2), handleOut: vec2(1, -2) });
  });

  it("CORNER : ne touche que la poignée modifiée", () => {
    const next = setHandle(pathWith(EAnchorKind.CORNER), "m", EHandleSide.OUT, vec2(1, 1));
    expect(next.anchors[1]).toMatchObject({
      handleIn: vec2(-2, 0),
      handleOut: vec2(1, 1),
      kind: EAnchorKind.CORNER,
    });
  });

  it("SHARP : passe en CORNER sauf pour une poignée nulle", () => {
    expect(
      setHandle(pathWith(EAnchorKind.SHARP), "m", EHandleSide.OUT, vec2(1, 0)).anchors[1]?.kind,
    ).toBe(EAnchorKind.CORNER);
    expect(
      setHandle(pathWith(EAnchorKind.SHARP), "m", EHandleSide.OUT, vec2(0, 0)).anchors[1]?.kind,
    ).toBe(EAnchorKind.SHARP);
  });

  it("garde des origines d'arc valides", async () => {
    await fc.assert(
      fc.property(
        arcPathArbitrary(),
        fc.nat(),
        fc.boolean(),
        pointArbitrary(20),
        (path, rank, incoming, handle) => {
          const side = incoming ? EHandleSide.IN : EHandleSide.OUT;
          const next = setHandle(path, path.anchors[rank % path.anchors.length]!.id, side, handle);
          expect(maxArcDeviation(next)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
        },
      ),
    );
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => setHandle(pathWith(EAnchorKind.CORNER), "zz", EHandleSide.IN, vec2(0, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
