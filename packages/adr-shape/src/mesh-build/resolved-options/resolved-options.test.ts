import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { DEFAULT_MIN_THICKNESS } from "../../units";
import { createExtrusion } from "../../volume";
import { resolveMeshOptions } from "./resolved-options";

describe("resolveMeshOptions", () => {
  it("applique les valeurs par défaut, la plus longue arête suivant la taille de la pièce", () => {
    const resolved = resolveMeshOptions({}, 400);
    expect(resolved).toEqual({
      tolerance: 0.1,
      maxEdgeLength: 10,
      profileEdgeLength: 1,
      minThickness: DEFAULT_MIN_THICKNESS,
      creaseAngle: Math.PI / 6,
      loftStations: 48,
      sectionSamples: 64,
      defaultVolume: createExtrusion(3),
      maxVertices: 1_000_000,
    });
    expect(resolveMeshOptions({}, 4).maxEdgeLength).toBe(1);
  });

  it("garde les réglages fournis", () => {
    const defaultVolume = createExtrusion(5, [], 1);
    const options = {
      tolerance: 0.01,
      maxEdgeLength: 2,
      profileEdgeLength: 0.1,
      minThickness: 0.2,
      creaseAngle: 0,
      loftStations: 2,
      sectionSamples: 3,
      defaultVolume,
      maxVertices: 3,
    };
    expect(resolveMeshOptions(options, 400)).toEqual(options);
  });

  it.each([
    { tolerance: 0 },
    { maxEdgeLength: -1 },
    { profileEdgeLength: Number.NaN },
    { minThickness: 0 },
    { creaseAngle: -0.1 },
    { creaseAngle: 4 },
    { loftStations: 1 },
    { loftStations: 2.5 },
    { sectionSamples: 2 },
    { sectionSamples: 3.5 },
    { maxVertices: 2 },
    { maxVertices: 10.5 },
  ])("refuse le réglage hors domaine %o", (options) => {
    expect(() => resolveMeshOptions(options, 100)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
