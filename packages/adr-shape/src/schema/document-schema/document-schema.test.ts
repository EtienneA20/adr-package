import { describe, expect, it } from "vitest";

import { createDocument, findPart } from "../../document";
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
});
