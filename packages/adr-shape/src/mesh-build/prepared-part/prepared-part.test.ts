import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { EValidationIssueCode } from "../../validate";
import { vec2 } from "../../vector";
import { EEdgeFace, EEdgeProfileKind, createExtrusion } from "../../volume";
import { preparePart } from "./prepared-part";

const PLATE = createPart(createContour(createRectanglePath(vec2(0, 0), 30, 40)), {
  name: "Plaque",
});

describe("preparePart", () => {
  it("retient le volume par défaut et règle la plus longue arête sur la diagonale", () => {
    const { volume, options } = preparePart(PLATE, { defaultVolume: createExtrusion(2) });
    expect(volume).toEqual(createExtrusion(2));
    expect(options.maxEdgeLength).toBeCloseTo(50 / 40, 12);
  });

  it("garde le volume de la pièce", () => {
    const part = { ...PLATE, volume: createExtrusion(6) };
    expect(preparePart(part, {}).volume).toBe(part.volume);
  });

  it("refuse un contour qui se coupe", () => {
    const bowTie = createPolylinePath([vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)]);
    const part = createPart(createContour(bowTie), { name: "Nœud" });
    expect(() => preparePart(part, {})).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_PATH,
        message: expect.stringContaining("« Nœud »") as unknown,
        details: { issues: [expect.objectContaining({ severity: "error" })] },
      }),
    );
  });

  it("refuse un volume en erreur", () => {
    const volume = createExtrusion(4, [
      {
        id: "t",
        edgeRanges: ["absente"],
        faces: EEdgeFace.TOP,
        profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
      },
    ]);
    expect(() => preparePart({ ...PLATE, volume }, {})).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_VOLUME,
        details: {
          issues: [expect.objectContaining({ code: EValidationIssueCode.UNKNOWN_EDGE_RANGE })],
        },
      }),
    );
  });

  it("refuse un réglage hors de son domaine", () => {
    expect(() => preparePart(PLATE, { tolerance: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
