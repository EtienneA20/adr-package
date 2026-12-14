import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createPath } from "../../create";
import { createDocument, createPart, resolvePlacements } from "../../document";
import { reversePath } from "../../edit";
import { dimensionDocument, sequentialIds } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { pointRefSample } from "../point-ref-sample";
import { radiusCenter } from "./radius-center";

/**
 * Rayon et centre d'un point d'un document.
 *
 * @param document - Document.
 * @param partId - Pièce.
 * @param anchorId - Ancre.
 * @param t - Paramètre.
 * @returns Le rayon et le centre.
 */
function at(
  document: ReturnType<typeof dimensionDocument>,
  partId: string,
  anchorId: string,
  t: number,
) {
  const ref = { partId, location: { anchorId, t } };
  return radiusCenter(pointRefSample(document, ref, resolvePlacements(document)));
}

describe("radiusCenter", () => {
  it("prend le rayon et le centre exacts de l'origine d'arc", () => {
    expect(at(dimensionDocument(), "c", "c1", 0.3)).toEqual({ radius: 5, center: vec2(0, 0) });
  });

  it("renvoie un rayon infini sans centre sur une portion droite", () => {
    expect(at(dimensionDocument(), "a", "o0", 0.5)).toEqual({ radius: Infinity });
  });

  it("prend le cercle osculateur, du bon côté, sans origine d'arc", () => {
    // Cercle sans origines d'arc, parcouru dans les deux sens : le centre reste au centre. La
    // cubique n'approche le cercle qu'à quelques centièmes près en courbure.
    const circle = createCirclePath(vec2(0, 0), 10, { createId: sequentialIds("k") });
    const bare = createPath(
      circle.anchors.map(({ id, position, handleIn, handleOut, kind }) => ({
        id,
        position,
        handleIn,
        handleOut,
        kind,
      })),
      true,
    );
    for (const path of [bare, reversePath(bare)]) {
      const document = createDocument({
        parts: [createPart(createContour(path), { id: "q" })],
      });
      const { radius, center } = at(document, "q", "k1", 0.5);
      expect(radius).toBeCloseTo(10, 1);
      expect(vec2Distance(center ?? vec2(99, 99), vec2(0, 0))).toBeLessThan(0.05);
    }
  });
});
