import { describe, expect, it } from "vitest";

import { createContour, createPolylinePath } from "../../create";
import { polygon, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createExtrusion, EEdgeFace, EEdgeProfileKind } from "../../volume";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { EDimensionDrive, EDimensionKind } from "../dimension-model";
import { EPlacementKind } from "../placement-kind";
import { validateDocument } from "./validate-document";

const valid = createPart(createContour(square("o", vec2(0, 0), 10)), {
  id: "ok",
  namedPoints: [{ name: "coin", location: { anchorId: "o0", t: 0 } }],
});

describe("validateDocument", () => {
  it("ne signale rien pour un document valide", () => {
    expect(validateDocument(createDocument({ parts: [valid] }))).toEqual([]);
  });

  it("rattache les avertissements d'apparence à leur pièce", () => {
    const dressed = createPart(createContour(square("o", vec2(0, 0), 10)), {
      id: "habillée",
      appearance: { materialId: "absent", zoneMaterials: {}, patterns: [] },
    });
    expect(validateDocument(createDocument({ parts: [dressed] }))).toEqual([
      expect.objectContaining({
        partId: "habillée",
        code: "unknown-material",
        severity: "warning",
      }),
    ]);
  });

  it("rattache les problèmes de contour et de repères à leur pièce", () => {
    const crossed = createPart(
      createContour(polygon("x", [vec2(0, 0), vec2(60, 50), vec2(60, 0), vec2(0, 30)])),
      { id: "croisée", namedPoints: [{ name: "perdu", location: { anchorId: "z", t: 0 } }] },
    );
    const short = createPart(
      createContour(
        createPolylinePath([vec2(0, 0), vec2(0.05, 0), vec2(0, 10)], {
          createId: () => `s${Math.random()}`,
        }),
      ),
      { id: "courte" },
    );
    const issues = validateDocument(createDocument({ parts: [valid, crossed, short] }), {
      minSegmentLength: 0.1,
    });
    expect(issues.map(({ partId, code }) => `${partId}:${code}`)).toEqual(
      expect.arrayContaining([
        "croisée:self-intersection",
        "croisée:unknown-location",
        "courte:short-segment",
      ]),
    );
    expect(issues.every(({ partId }) => partId !== "ok")).toBe(true);
  });

  it("signale les placements impossibles d'un document construit à la main", () => {
    const orphan = {
      ...valid,
      id: "orpheline",
      placement: {
        kind: EPlacementKind.ANCHORED,
        targetPartId: "absente",
        targetPoint: "coin",
        point: "coin",
        rotation: 0,
        mirrored: false,
      },
    };
    const document = { ...createDocument(), parts: [orphan] };
    expect(validateDocument(document)).toEqual([
      expect.objectContaining({
        partId: "orpheline",
        code: "invalid-placement",
        severity: "error",
      }),
    ]);
  });

  it("signale les cotes vers une cible absente", () => {
    const dimension = {
      id: "d",
      kind: EDimensionKind.RADIUS,
      at: { partId: "ok", namedPoint: "perdu" },
      offset: 0,
      drive: EDimensionDrive.NONE,
    } as const;
    const document = createDocument({ parts: [valid], dimensions: [dimension] });
    expect(validateDocument(document)).toEqual([
      expect.objectContaining({ partId: "ok", dimensionId: "d", code: "unknown-dimension-target" }),
    ]);
  });

  it("rattache les problèmes de volume à leur pièce", () => {
    const volume = createExtrusion(4, [
      {
        id: "t",
        edgeRanges: ["absente"],
        faces: EEdgeFace.BOTH,
        profile: { kind: EEdgeProfileKind.ROUNDED, radius: 1 },
      },
    ]);
    const document = createDocument({ parts: [{ ...valid, volume }] });
    expect(validateDocument(document)).toEqual([
      expect.objectContaining({ partId: "ok", code: "unknown-edge-range" }),
    ]);
  });
});
