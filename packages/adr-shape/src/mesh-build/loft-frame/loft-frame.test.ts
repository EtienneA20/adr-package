import { describe, expect, it } from "vitest";

import { createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { vec2, type IVec2 } from "../../vector";
import { createLoft } from "../../volume";
import { resolveMeshOptions } from "../resolved-options";
import { lineCrossings, loftFrame, requireLoftSections, stationSpan } from "./loft-frame";

const SQUARE: IVec2[] = [vec2(0, 0), vec2(2, 0), vec2(2, 2), vec2(0, 2)];
const LOFT = createLoft({ from: vec2(0, 1), to: vec2(4, 1) }, [
  { position: 0, path: createRectanglePath(vec2(-1, 0), 2, 1) },
  { position: 1, path: createRectanglePath(vec2(-1, 0), 2, 3) },
]);

describe("lineCrossings", () => {
  it("compte une seule fois un sommet traversé", () => {
    const diamond: IVec2[] = [vec2(0, -1), vec2(1, 0), vec2(0, 1), vec2(-1, 0)];
    expect(lineCrossings([diamond], vec2(0, 0), vec2(1, 0))).toEqual([-1, 1]);
  });

  it("ignore les côtés parallèles à la droite", () => {
    expect(lineCrossings([SQUARE], vec2(1, 1), vec2(0, 1))).toEqual([-1, 1]);
  });
});

describe("loftFrame", () => {
  it("donne l'axe unitaire, sa normale à gauche et sa longueur", () => {
    expect(loftFrame(LOFT)).toEqual({
      origin: vec2(0, 1),
      direction: { x: 1, y: 0 },
      left: { x: -0, y: 1 },
      length: 4,
    });
  });
});

describe("stationSpan", () => {
  it("mesure la largeur du contour en travers de l'axe", () => {
    const frame = { ...loftFrame(LOFT), length: 2 };
    expect(stationSpan([SQUARE], frame, 0.5)).toEqual({ centre: vec2(1, 1), from: -1, to: 1 });
  });

  it("refuse une station hors du contour", () => {
    expect(() => stationSpan([SQUARE], loftFrame(LOFT), 1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_VOLUME }),
    );
  });
});

describe("requireLoftSections", () => {
  it("prépare les sections d'un loft valide", () => {
    const sections = requireLoftSections(LOFT, resolveMeshOptions({ sectionSamples: 8 }, 10));
    expect(sections.positions).toEqual([0, 1]);
    expect(sections.points.map((points) => points.length)).toEqual([8, 8]);
  });
});
