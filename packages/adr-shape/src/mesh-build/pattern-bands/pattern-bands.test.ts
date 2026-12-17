import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath } from "../../create";
import { createPart } from "../../document";
import { createSurfacePattern, ESurfaceZone } from "../../material";
import { vec2 } from "../../vector";
import { resolveMeshOptions } from "../resolved-options";
import { bandCorners, bandOffset, patternBands } from "./pattern-bands";

/** Carré de 40 mm, ancres c0 (0, 0) à c3 (0, 40). */
const SQUARE = createPolylinePath([vec2(0, 0), vec2(40, 0), vec2(40, 40), vec2(0, 40)], {
  createId: (() => {
    let next = 0;
    return () => `c${String(next++)}`;
  })(),
});

const OPTIONS = resolveMeshOptions({}, 40 * Math.SQRT2);

const PATTERN = createSurfacePattern({
  id: "stries",
  zones: [ESurfaceZone.TOP],
  width: 3,
  step: 2,
  normalMap: "stries.png",
  edgeRanges: ["plage"],
});

/**
 * Bande du motif sur une plage du côté y = 0.
 *
 * @param start - Paramètre de début sur le côté.
 * @param end - Paramètre de fin sur le côté.
 * @returns La bande.
 */
function bandOn(start: number, end: number): ReturnType<typeof patternBands>[number] {
  const part = createPart(createContour(SQUARE), {
    edgeRanges: [
      { name: "plage", start: { anchorId: "c0", t: start }, end: { anchorId: "c0", t: end } },
    ],
  });
  const [band] = patternBands(part, [PATTERN], OPTIONS);
  if (!band) throw new Error("bande absente");
  return band;
}

describe("patternBands", () => {
  it("pose les coins de la bande de part et d'autre des extrémités d'une plage", () => {
    const band = bandOn(0.25, 0.75);
    expect(band.pattern).toBe(PATTERN);
    expect(band.corners).toHaveLength(4);
    for (const corner of band.corners) expect(Math.abs(corner.y)).toBeCloseTo(3, 9);
  });

  it("borde tout le pourtour depuis le point d'une plage ponctuelle", () => {
    const corners = bandOn(0.5, 0.5).corners;
    expect(corners).toHaveLength(4);
    for (const corner of corners) expect(corner.x).toBeCloseTo(20, 9);
  });

  it("ne pose aucun coin pour une bande fermée sur tout le pourtour", () => {
    const part = createPart(createContour(SQUARE));
    const [band] = patternBands(part, [{ ...PATTERN, edgeRanges: undefined }], OPTIONS);
    expect(band?.corners).toEqual([]);
  });
});

describe("bandCorners", () => {
  it("ne pose aucun coin aux extrémités d'une polyligne réduite à un point", () => {
    const point = vec2(5, 5);
    expect(bandCorners([{ points: [point, point], closed: false }], 2)).toEqual([]);
  });
});

describe("bandOffset", () => {
  it("donne la distance au bord en face de la plage et l'infini au-delà", () => {
    const band = bandOn(0.25, 0.75);
    expect(bandOffset(band, 20, 2)).toBeCloseTo(2, 9);
    expect(bandOffset(band, 1, 2)).toBe(Infinity);
    expect(bandOffset(band, 20, 39)).toBe(Infinity);
  });
});
