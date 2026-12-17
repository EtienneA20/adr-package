import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createMaterial, ESurfaceZone } from "../../material";
import { vec2 } from "../../vector";
import { createDocument } from "../create-document";
import { createPart } from "../create-part";
import { partZoneMaterial } from "./part-zone-material";

const contour = createContour(createRectanglePath(vec2(0, 0), 40, 20));
const WALNUT = createMaterial({ id: "noyer" });
const BRASS = createMaterial({ id: "laiton" });

describe("partZoneMaterial", () => {
  const part = createPart(contour, {
    appearance: {
      materialId: "noyer",
      zoneMaterials: { [ESurfaceZone.SIDE]: "laiton" },
      patterns: [],
    },
  });
  const document = createDocument({ parts: [part], materials: [WALNUT, BRASS] });

  it("donne le matériau de la zone, sinon celui de la pièce", () => {
    expect(partZoneMaterial(document, part, ESurfaceZone.SIDE)).toBe(BRASS);
    expect(partZoneMaterial(document, part, ESurfaceZone.TOP)).toBe(WALNUT);
  });

  it("ne donne rien sans apparence, sans matériau, ou pour un matériau absent", () => {
    expect(partZoneMaterial(document, createPart(contour), ESurfaceZone.TOP)).toBeUndefined();
    const bare = createPart(contour, { appearance: { zoneMaterials: {}, patterns: [] } });
    expect(partZoneMaterial(document, bare, ESurfaceZone.TOP)).toBeUndefined();
    expect(
      partZoneMaterial(createDocument({ parts: [part] }), part, ESurfaceZone.TOP),
    ).toBeUndefined();
  });
});
