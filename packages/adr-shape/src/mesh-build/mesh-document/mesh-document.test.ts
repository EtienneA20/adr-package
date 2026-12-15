import { describe, expect, it, vi } from "vitest";

import { createContour, createPolylinePath } from "../../create";
import * as documentModule from "../../document";
import { EPlacementKind, createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { IDENTITY_MATRIX } from "../../transform";
import { vec2 } from "../../vector";
import { meshDocument } from "./mesh-document";

const BOW_TIE = createContour(
  createPolylinePath([vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)]),
);

describe("meshDocument", () => {
  it("maille chaque pièce avec la matrice de son placement", () => {
    const document = twoPartDocument();
    const { parts, issues } = meshDocument(document);
    expect(issues).toEqual([]);
    expect(parts.map(({ partId }) => partId)).toEqual(["a", "b"]);
    expect(parts[0]?.matrix).toEqual(documentModule.resolvePlacements(document).get("a"));
  });

  it("range les pièces invalides dans les problèmes, rattachées à la pièce", () => {
    const document = twoPartDocument();
    const broken = createPart(BOW_TIE, { id: "c" });
    const { parts, issues } = meshDocument({ ...document, parts: [...document.parts, broken] });
    expect(parts).toHaveLength(2);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.every(({ partId }) => partId === "c")).toBe(true);
  });

  it("laisse les pièces à l'identité si un placement est impossible", () => {
    const orphan = createPart(
      createContour(createPolylinePath([vec2(0, 0), vec2(5, 0), vec2(0, 5)])),
      {
        id: "orpheline",
        namedPoints: [{ name: "début", location: { anchorId: "a0", t: 0 } }],
        placement: {
          kind: EPlacementKind.ANCHORED,
          targetPartId: "absente",
          targetPoint: "fin",
          point: "début",
          rotation: 0,
          mirrored: false,
        },
      },
    );
    const { parts } = meshDocument({ ...twoPartDocument(), parts: [orphan] });
    expect(parts[0]?.matrix).toBe(IDENTITY_MATRIX);
  });

  it("laisse passer une erreur de réglage", () => {
    expect(() => meshDocument(twoPartDocument(), { tolerance: -1 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("laisse passer une erreur imprévue", () => {
    const spy = vi.spyOn(documentModule, "validatePartVolume").mockImplementation(() => {
      throw new TypeError("imprévue");
    });
    expect(() => meshDocument(twoPartDocument())).toThrow(TypeError);
    spy.mockRestore();
  });
});
