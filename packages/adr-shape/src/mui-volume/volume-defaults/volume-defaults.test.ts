import { describe, expect, it } from "vitest";

import { createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { vec2 } from "../../vector";
import { createExtrusion, EVolumeKind } from "../../volume";
import { defaultExtrusion, defaultLoft, newTreatment } from "./volume-defaults";

/**
 * Pièce rectangulaire.
 *
 * @param width - Largeur.
 * @param height - Hauteur.
 * @returns La pièce.
 */
function rectangle(width: number, height: number) {
  return createPart(createContour(createRectanglePath(vec2(0, 0), width, height)));
}

describe("defaultExtrusion", () => {
  it("propose une plaque de 3 mm sans profil", () => {
    expect(defaultExtrusion()).toEqual({ kind: EVolumeKind.EXTRUSION, thickness: 3, edges: [] });
  });
});

describe("defaultLoft", () => {
  it("place l'axe le long de la plus grande dimension, rentré aux bouts", () => {
    const wide = defaultLoft(rectangle(100, 20));
    expect(wide.axis).toEqual({ from: vec2(5, 10), to: vec2(95, 10) });
    expect(wide.sections.map(({ position }) => position)).toEqual([0, 1]);
    const tall = defaultLoft(rectangle(20, 100));
    expect(tall.axis).toEqual({ from: vec2(10, 5), to: vec2(10, 95) });
  });
});

describe("newTreatment", () => {
  it("donne un identifiant libre et un arrondi à l'échelle de l'épaisseur", () => {
    const first = newTreatment(createExtrusion(4));
    expect(first).toEqual({
      id: "edge-1",
      faces: "both",
      profile: { kind: "rounded", radius: 1 },
    });
    const taken = createExtrusion(4, [{ ...first, id: "edge-2" }]);
    expect(newTreatment(taken).id).toBe("edge-3");
  });
});
