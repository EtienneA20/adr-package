import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { freePlacement } from "../free-placement";
import { documentBounds } from "./document-bounds";

const contour = createContour(square("o", vec2(0, 0), 10));

describe("documentBounds", () => {
  it("est indéfinie pour un document vide", () => {
    expect(documentBounds(createDocument())).toBeUndefined();
  });

  it("englobe toutes les pièces placées", () => {
    const document = createDocument({
      parts: [
        createPart(contour, { id: "a", placement: freePlacement(vec2(-5, 20)) }),
        createPart(contour, { id: "b", placement: freePlacement(vec2(30, -2)) }),
      ],
    });
    expect(documentBounds(document)).toEqual({ minX: -5, minY: -2, maxX: 40, maxY: 30 });
  });
});
