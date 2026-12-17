import { describe, expect, it } from "vitest";

import { createDocument, EDimensionDrive, EDimensionKind, findPart } from "../../document";
import { EAxis } from "../../edit";
import { createMaterial } from "../../material";
import { twoPartDocument } from "../../test-utils";
import { shapeDocumentSchema } from "./document-schema";

describe("shapeDocumentSchema", () => {
  const document = twoPartDocument();

  it("accepte un document cohérent, vide ou non", () => {
    expect(shapeDocumentSchema.parse(document)).toEqual(document);
    expect(shapeDocumentSchema.parse(createDocument())).toEqual(createDocument());
  });

  it("refuse une autre version, une unité inconnue ou une grille invalide", () => {
    expect(shapeDocumentSchema.safeParse({ ...document, schemaVersion: 2 }).success).toBe(false);
    expect(shapeDocumentSchema.safeParse({ ...document, displayUnit: "ft" }).success).toBe(false);
    const grid = { spacing: 10, subdivisions: 0.5 };
    expect(shapeDocumentSchema.safeParse({ ...document, grid }).success).toBe(false);
  });

  it("refuse des identifiants de pièces répétés et des ancrages impossibles", () => {
    const a = findPart(document, "a");
    const twice = shapeDocumentSchema.safeParse({ ...document, parts: [a, a] });
    expect(twice.error?.issues[0]?.path).toEqual(["parts"]);
    const orphan = shapeDocumentSchema.safeParse({ ...document, parts: [findPart(document, "b")] });
    expect(orphan.error?.issues[0]?.message).toMatch(/a/);
  });

  it("relit un document sans cotes ni calques (phase 2) et une pièce sans verrou", () => {
    const legacy = JSON.parse(JSON.stringify(document)) as Record<string, unknown> & {
      parts: Record<string, unknown>[];
    };
    delete legacy.dimensions;
    delete legacy.references;
    delete legacy.materials;
    for (const part of legacy.parts) delete part.locked;
    expect(shapeDocumentSchema.parse(legacy)).toEqual(document);
  });

  it("situe les cotes sur une pièce absente et les calques répétés", () => {
    const dimension = {
      id: "d",
      kind: EDimensionKind.EXTENT,
      partId: "z",
      axis: EAxis.X,
      offset: 0,
      drive: EDimensionDrive.NONE,
    };
    const onMissing = shapeDocumentSchema.safeParse({ ...document, dimensions: [dimension] });
    expect(onMissing.error?.issues[0]?.path).toEqual(["dimensions"]);
    const reference = {
      id: "r",
      name: "Photo",
      source: "photo.jpg",
      width: 10,
      height: 10,
      position: { x: 0, y: 0 },
      rotation: 0,
      scale: 1,
      opacity: 1,
      visible: true,
      locked: false,
    };
    const twice = shapeDocumentSchema.safeParse({
      ...document,
      references: [reference, reference],
    });
    expect(twice.error?.issues[0]?.path).toEqual(["references"]);
  });

  it("relit les matériaux et situe un matériau répété", () => {
    const walnut = createMaterial({ id: "noyer" });
    const dressed = { ...document, materials: [walnut] };
    expect(shapeDocumentSchema.parse(dressed)).toEqual(dressed);
    const twice = shapeDocumentSchema.safeParse({ ...document, materials: [walnut, walnut] });
    expect(twice.error?.issues[0]?.path).toEqual(["materials"]);
  });
});
