import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createExtrusion } from "../../volume";
import { freePlacement } from "../free-placement";
import { createPart } from "./create-part";

const contour = createContour(square("o", vec2(0, 0), 10));
const point = (name: string) => ({ name, location: { anchorId: "o0", t: 0 } });

describe("createPart", () => {
  it("applique les valeurs par défaut", () => {
    const part = createPart(contour, { createId: () => "p1" });
    expect(part).toEqual({
      id: "p1",
      name: "Pièce",
      contour,
      namedPoints: [],
      edgeRanges: [],
      placement: freePlacement(),
      locked: false,
      metadata: {},
    });
  });

  it("verrouille la pièce sur demande", () => {
    expect(createPart(contour, { locked: true }).locked).toBe(true);
  });

  it("reprend l'apparence demandée, absente par défaut", () => {
    const appearance = { materialId: "noyer", zoneMaterials: {}, patterns: [] };
    expect(createPart(contour, { appearance }).appearance).toBe(appearance);
    expect(createPart(contour)).not.toHaveProperty("appearance");
  });

  it("reprend le volume demandé", () => {
    const volume = createExtrusion(3);
    expect(createPart(contour, { volume }).volume).toBe(volume);
    expect(createPart(contour)).not.toHaveProperty("volume");
  });

  it("produit un UUID sans générateur", () => {
    expect(createPart(contour).id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("reprend les options fournies", () => {
    const range = { name: "bord", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o1", t: 0 } };
    const part = createPart(contour, {
      id: "lame",
      name: "Lame",
      namedPoints: [point("a")],
      edgeRanges: [range],
      placement: freePlacement(vec2(1, 2)),
      metadata: { essence: "chêne" },
    });
    expect(part).toMatchObject({
      id: "lame",
      name: "Lame",
      namedPoints: [point("a")],
      edgeRanges: [range],
      placement: { position: { x: 1, y: 2 } },
      metadata: { essence: "chêne" },
    });
  });

  it("lève DUPLICATE_ID pour deux repères de même nom", () => {
    const range = { name: "r", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o1", t: 0 } };
    for (const options of [
      { namedPoints: [point("a"), point("a")] },
      { edgeRanges: [range, range] },
    ]) {
      expect(() => createPart(contour, options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }),
      );
    }
  });
});
