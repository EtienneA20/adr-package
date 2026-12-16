import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createMaterial, createSurfacePattern, ESurfaceZone } from "../../material";
import { vec2 } from "../../vector";
import { createExtrusion, createLoft } from "../../volume";
import { createPart } from "../create-part";
import { appearanceIssues } from "./appearance-issues";

const contour = createContour(createRectanglePath(vec2(0, 0), 40, 20));
const WALNUT = createMaterial({ id: "noyer" });
const pattern = (options = {}) =>
  createSurfacePattern({ id: "stries", step: 2, normalMap: "n.webp", ...options });

describe("appearanceIssues", () => {
  it("ne signale rien sans apparence, ni pour une apparence valide", () => {
    expect(appearanceIssues(createPart(contour), [])).toEqual([]);
    const part = createPart(contour, {
      volume: createExtrusion(4),
      edgeRanges: [{ name: "dos", start: { anchorId: "a", t: 0 }, end: { anchorId: "b", t: 0 } }],
      appearance: {
        materialId: "noyer",
        zoneMaterials: { [ESurfaceZone.SIDE]: "noyer" },
        patterns: [pattern({ materialId: "noyer", edgeRanges: ["dos"] })],
      },
    });
    expect(appearanceIssues(part, [WALNUT])).toEqual([]);
  });

  it("avertit de chaque matériau absent, avec son origine", () => {
    const part = createPart(contour, {
      volume: createExtrusion(4),
      appearance: {
        materialId: "chene",
        zoneMaterials: { [ESurfaceZone.TOP]: "ebene" },
        patterns: [pattern({ materialId: "laiton" })],
      },
    });
    expect(appearanceIssues(part, [WALNUT])).toEqual([
      expect.objectContaining({
        code: "unknown-material",
        severity: "warning",
        message: "Matériau « chene » (pièce) absent du document.",
      }),
      expect.objectContaining({ message: "Matériau « ebene » (zone « top ») absent du document." }),
      expect.objectContaining({
        message: "Matériau « laiton » (motif « stries ») absent du document.",
      }),
    ]);
  });

  it("avertit d'une plage de bord absente et d'un motif hors d'une plaque", () => {
    const appearance = { zoneMaterials: {}, patterns: [pattern({ edgeRanges: ["dos"] })] };
    const plane = createPart(contour, { appearance });
    expect(appearanceIssues(plane, []).map(({ code }) => code)).toEqual([
      "unknown-edge-range",
      "invalid-pattern",
    ]);
    const loft = createPart(contour, {
      appearance: { zoneMaterials: {}, patterns: [pattern()] },
      volume: createLoft({ from: vec2(0, 10), to: vec2(40, 10) }, [
        { position: 0, path: createRectanglePath(vec2(-1, -1), 2, 2) },
        { position: 1, path: createRectanglePath(vec2(-1, -1), 2, 2) },
      ]),
    });
    expect(appearanceIssues(loft, [])).toEqual([
      expect.objectContaining({ code: "invalid-pattern", severity: "warning" }),
    ]);
  });
});
