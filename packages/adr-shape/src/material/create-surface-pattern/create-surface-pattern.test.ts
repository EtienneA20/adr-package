import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { shapeErrorOf } from "../../test-utils";
import { ESurfaceZone, type PatternZone } from "../surface-zone";
import { createSurfacePattern } from "./create-surface-pattern";

const BASE = { id: "p", step: 2, normalMap: "strie.webp" };

describe("createSurfacePattern", () => {
  it("couvre par défaut la face haute, sur tout le pourtour", () => {
    expect(createSurfacePattern({ ...BASE, id: undefined, createId: () => "p1" })).toEqual({
      id: "p1",
      zones: [ESurfaceZone.TOP],
      width: 5,
      step: 2,
      offset: 0,
      normalMap: "strie.webp",
      strength: 1,
    });
  });

  it("garde les plages, les zones et le matériau fournis", () => {
    const pattern = createSurfacePattern({
      ...BASE,
      edgeRanges: ["dos"],
      zones: [ESurfaceZone.SIDE, ESurfaceZone.BOTTOM],
      width: 3,
      offset: 1,
      strength: 0,
      materialId: "laiton",
    });
    expect(pattern).toMatchObject({ edgeRanges: ["dos"], materialId: "laiton", strength: 0 });
    expect(createSurfacePattern(pattern)).toEqual(pattern);
  });

  it.each<[Record<string, unknown>, string]>([
    [{ zones: [] }, "zones"],
    [{ zones: [ESurfaceZone.TOP, ESurfaceZone.TOP] }, "zones"],
    [{ zones: [ESurfaceZone.PROFILE as PatternZone] }, "zones"],
    [{ width: 0 }, "width"],
    [{ step: -1 }, "step"],
    [{ offset: Number.NaN }, "offset"],
    [{ strength: -0.5 }, "strength"],
    [{ strength: Number.POSITIVE_INFINITY }, "strength"],
    [{ normalMap: "" }, "normalMap"],
  ])("refuse une valeur invalide (%o)", (options, name) => {
    expect(shapeErrorOf(() => createSurfacePattern({ ...BASE, ...options }))).toMatchObject({
      code: EShapeErrorCode.INVALID_ARGUMENT,
      details: { name },
    });
  });
});
