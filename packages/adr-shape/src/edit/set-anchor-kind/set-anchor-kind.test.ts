import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createAnchor, createPath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind, type IPath } from "../../path";
import { arcPathArbitrary, maxArcDeviation } from "../../test-utils";
import { DEFAULT_ARC_TOLERANCE } from "../../units";
import { vec2, type IVec2 } from "../../vector";
import { setAnchorKind } from "./set-anchor-kind";

/**
 * Tracé de trois ancres dont celle du milieu, `m`, a les poignées données.
 *
 * @param handleIn - Poignée entrante.
 * @param handleOut - Poignée sortante.
 * @returns Le tracé.
 */
function pathWith(handleIn: IVec2, handleOut: IVec2): IPath {
  return createPath(
    [
      createAnchor(vec2(0, 0), { id: "s" }),
      createAnchor(vec2(10, 0), { id: "m", handleIn, handleOut }),
      createAnchor(vec2(20, 0), { id: "e" }),
    ],
    false,
  );
}

/**
 * Composantes d'un vecteur, -0 ramené à 0.
 *
 * @param v - Vecteur.
 * @returns Les composantes.
 */
function parts(v: IVec2): number[] {
  return [v.x + 0, v.y + 0];
}

const corner = pathWith(vec2(0, 2), vec2(3, 0));

describe("setAnchorKind", () => {
  it("SMOOTH : aligne les poignées sur la bissectrice en gardant les longueurs", () => {
    const anchor = setAnchorKind(corner, "m", EAnchorKind.SMOOTH).anchors[1]!;
    const d = Math.SQRT1_2;
    expect(anchor.kind).toBe(EAnchorKind.SMOOTH);
    expect(anchor.handleOut.x).toBeCloseTo(3 * d, 12);
    expect(anchor.handleOut.y).toBeCloseTo(-3 * d, 12);
    expect(anchor.handleIn.x).toBeCloseTo(-2 * d, 12);
    expect(anchor.handleIn.y).toBeCloseTo(2 * d, 12);
  });

  it("SYMMETRIC : aligne et égalise les longueurs", () => {
    const anchor = setAnchorKind(pathWith(vec2(-2, 0), vec2(4, 0)), "m", EAnchorKind.SYMMETRIC)
      .anchors[1]!;
    expect(anchor.kind).toBe(EAnchorKind.SYMMETRIC);
    expect(parts(anchor.handleIn)).toEqual([-3, 0]);
    expect(parts(anchor.handleOut)).toEqual([3, 0]);
  });

  it("prend la direction sortante quand les poignées sont confondues", () => {
    const anchor = setAnchorKind(pathWith(vec2(2, 0), vec2(4, 0)), "m", EAnchorKind.SMOOTH)
      .anchors[1]!;
    expect(parts(anchor.handleIn)).toEqual([-2, 0]);
    expect(parts(anchor.handleOut)).toEqual([4, 0]);
  });

  it("SHARP annule les poignées, CORNER les garde", () => {
    expect(setAnchorKind(corner, "m", EAnchorKind.SHARP).anchors[1]).toMatchObject({
      handleIn: vec2(0, 0),
      handleOut: vec2(0, 0),
      kind: EAnchorKind.SHARP,
    });
    expect(setAnchorKind(corner, "m", EAnchorKind.CORNER).anchors[1]).toMatchObject({
      handleIn: vec2(0, 2),
      handleOut: vec2(3, 0),
    });
  });

  it("garde des origines d'arc valides", async () => {
    const kinds = fc.constantFrom(...Object.values(EAnchorKind));
    await fc.assert(
      fc.property(arcPathArbitrary(), fc.nat(), kinds, (path, rank, kind) => {
        const next = setAnchorKind(path, path.anchors[rank % path.anchors.length]!.id, kind);
        expect(maxArcDeviation(next)).toBeLessThanOrEqual(DEFAULT_ARC_TOLERANCE * 1.01);
      }),
    );
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => setAnchorKind(corner, "zz", EAnchorKind.SHARP)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
