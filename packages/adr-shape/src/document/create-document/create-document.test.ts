import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { createMaterial } from "../../material";
import { shapeErrorOf, square } from "../../test-utils";
import { ELengthUnit } from "../../units";
import { vec2 } from "../../vector";
import { createPart } from "../create-part";
import { EDimensionDrive, EDimensionKind, type Dimension } from "../dimension-model";
import { DEFAULT_GRID } from "../grid-settings";
import { EPlacementKind } from "../placement-kind";
import type { IReferenceImage } from "../reference-image";
import { createDocument } from "./create-document";

const contour = createContour(square("o", vec2(0, 0), 10));
const corner = [{ name: "coin", location: { anchorId: "o0", t: 0 } }];
const anchored = (targetPartId: string, point = "coin") => ({
  kind: EPlacementKind.ANCHORED,
  targetPartId,
  targetPoint: "coin",
  point,
  rotation: 0,
  mirrored: false,
});

describe("createDocument", () => {
  it("applique les valeurs par défaut", () => {
    expect(createDocument()).toEqual({
      schemaVersion: 1,
      displayUnit: ELengthUnit.MILLIMETER,
      parts: [],
      grid: DEFAULT_GRID,
      dimensions: [],
      references: [],
      materials: [],
      metadata: {},
    });
  });

  it("garde les matériaux fournis et refuse deux matériaux de même identifiant", () => {
    const walnut = createMaterial({ id: "noyer" });
    expect(createDocument({ materials: [walnut] }).materials).toEqual([walnut]);
    expect(shapeErrorOf(() => createDocument({ materials: [walnut, walnut] }))).toMatchObject({
      code: EShapeErrorCode.DUPLICATE_ID,
      details: { id: "noyer" },
    });
  });

  it("reprend les options et accepte un ancrage valide", () => {
    const a = createPart(contour, { id: "a", namedPoints: corner });
    const b = createPart(contour, { id: "b", namedPoints: corner, placement: anchored("a") });
    const document = createDocument({
      parts: [a, b],
      displayUnit: ELengthUnit.INCH,
      grid: { spacing: 25.4, subdivisions: 8 },
      metadata: { client: "atelier" },
    });
    expect(document).toMatchObject({
      parts: [a, b],
      displayUnit: "in",
      grid: { spacing: 25.4, subdivisions: 8 },
      metadata: { client: "atelier" },
    });
  });

  it("lève DUPLICATE_ID pour deux pièces de même identifiant", () => {
    const part = createPart(contour, { id: "a" });
    expect(() => createDocument({ parts: [part, part] })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
    );
  });

  it("lève INVALID_PLACEMENT pour une cible absente ou un cycle", () => {
    const orphan = createPart(contour, { id: "a", namedPoints: corner, placement: anchored("x") });
    const self = createPart(contour, { id: "a", namedPoints: corner, placement: anchored("a") });
    const a = createPart(contour, { id: "a", namedPoints: corner, placement: anchored("b") });
    const b = createPart(contour, { id: "b", namedPoints: corner, placement: anchored("a") });
    for (const parts of [[orphan], [self], [a, b]]) {
      expect(() => createDocument({ parts })).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_PLACEMENT }),
      );
    }
  });

  it("lève NAMED_POINT_NOT_FOUND pour un ancrage sur un point absent", () => {
    const a = createPart(contour, { id: "a", namedPoints: corner });
    const b = createPart(contour, { id: "b", namedPoints: corner, placement: anchored("a", "x") });
    expect(() => createDocument({ parts: [a, b] })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.NAMED_POINT_NOT_FOUND }),
    );
  });

  describe("cotes et calques", () => {
    const extent = (id: string, partId = "a"): Dimension => ({
      id,
      kind: EDimensionKind.EXTENT,
      partId,
      axis: EAxis.X,
      offset: 5,
      drive: EDimensionDrive.NONE,
    });
    const reference = (id: string): IReferenceImage => ({
      id,
      name: "Photo",
      source: "photo.jpg",
      width: 400,
      height: 300,
      position: vec2(0, 0),
      rotation: 0,
      scale: 0.1,
      opacity: 0.5,
      visible: true,
      locked: false,
    });

    it("garde les cotes et les calques fournis", () => {
      const a = createPart(contour, { id: "a" });
      const document = createDocument({
        parts: [a],
        dimensions: [extent("d1")],
        references: [reference("r1")],
      });
      expect(document.dimensions).toEqual([extent("d1")]);
      expect(document.references).toEqual([reference("r1")]);
    });

    it("lève DUPLICATE_ID pour deux cotes ou deux calques de même identifiant", () => {
      const parts = [createPart(contour, { id: "a" })];
      for (const options of [
        { parts, dimensions: [extent("d"), extent("d")] },
        { references: [reference("r"), reference("r")] },
      ]) {
        expect(() => createDocument(options)).toThrow(
          expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
        );
      }
    });

    it("lève PART_NOT_FOUND pour une cote sur une pièce absente", () => {
      const parts = [createPart(contour, { id: "a" })];
      expect(() => createDocument({ parts, dimensions: [extent("d", "z")] })).toThrow(
        expect.objectContaining({
          code: EShapeErrorCode.PART_NOT_FOUND,
          details: { dimensionId: "d", partId: "z" },
        }),
      );
    });
  });
});
