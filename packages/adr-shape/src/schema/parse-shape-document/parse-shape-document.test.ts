import fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { createDocument, createPart, freePlacement } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { serializeDocument } from "../../serialize";
import { pointArbitrary, starPathArbitrary, twoPartDocument } from "../../test-utils";
import { shapeDocumentSchema } from "../document-schema";
import { parseShapeDocument, safeParseShapeDocument } from "./parse-shape-document";

/** Documents quelconques : pièces à contour en étoile, placements libres, métadonnées. */
const documentArbitrary = fc
  .array(
    fc.tuple(
      starPathArbitrary({ curved: true }),
      pointArbitrary(100),
      fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
      fc.boolean(),
    ),
    { maxLength: 4 },
  )
  .map((parts) =>
    createDocument({
      parts: parts.map(([outer, position, rotation, mirrored], index) =>
        createPart(createContour(outer), {
          id: `p${String(index)}`,
          placement: freePlacement(position, rotation, mirrored),
          metadata: { rang: index },
        }),
      ),
    }),
  );

describe("parseShapeDocument", () => {
  it("relit un document sérialisé", () => {
    const document = twoPartDocument();
    expect(parseShapeDocument(JSON.parse(serializeDocument(document)))).toEqual(document);
  });

  it("lève INVALID_DOCUMENT avec les problèmes Zod, en français", () => {
    const raw = { ...twoPartDocument(), displayUnit: "ft", grid: { spacing: -1 } };
    expect(() => parseShapeDocument(raw)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_DOCUMENT,
        message: expect.stringMatching(/^Document invalide : displayUnit : .*attendu/) as unknown,
        details: { issues: expect.any(Array) as unknown },
      }),
    );
  });

  it("désigne le chemin de chaque problème", () => {
    expect(() => parseShapeDocument({ schemaVersion: 1 })).toThrow(/displayUnit/);
    const parts = [twoPartDocument().parts[1]];
    expect(() => parseShapeDocument({ ...twoPartDocument(), parts })).toThrow(/parts : /);
  });

  it("lève UNSUPPORTED_SCHEMA_VERSION pour une version future", () => {
    expect(() => parseShapeDocument({ schemaVersion: 99 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.UNSUPPORTED_SCHEMA_VERSION }),
    );
  });

  it("valide tout document généré, et relit sa sérialisation à l'identique (propriété)", () => {
    fc.assert(
      fc.property(documentArbitrary, (document) => {
        expect(shapeDocumentSchema.safeParse(document).success).toBe(true);
        const text = serializeDocument(document);
        expect(serializeDocument(parseShapeDocument(JSON.parse(text)))).toBe(text);
      }),
      { numRuns: 40 },
    );
  });
});

describe("safeParseShapeDocument", () => {
  it("renvoie le document ou l'erreur sans la lever", () => {
    const document = twoPartDocument();
    expect(safeParseShapeDocument(document)).toEqual({ success: true, document });
    const failure = safeParseShapeDocument("texte");
    expect(failure.success).toBe(false);
    expect(failure.success ? undefined : failure.error.code).toBe(EShapeErrorCode.INVALID_DOCUMENT);
  });
});
