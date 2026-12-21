import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { createPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { polygonArea } from "../../polygon";
import { type IVec2, vec2 } from "../../vector";
import { createExtrusion, EEdgeFace, EEdgeProfileKind, type IEdgeTreatment } from "../../volume";
import { surfaceHeightsAt } from "../surface-heights";
import { sectionPart } from "./section-part";

const PLATE = createPart(
  createContour(createRectanglePath(vec2(0, 0), 60, 40), [createCirclePath(vec2(20, 20), 6)]),
  { volume: createExtrusion(4) },
);

/** Profil de bord tiré au hasard : arrondi, plat ou creux, sur une face ou les deux. */
const TREATMENT: fc.Arbitrary<IEdgeTreatment> = fc.record({
  id: fc.constant("t"),
  faces: fc.constantFrom(EEdgeFace.BOTH, EEdgeFace.TOP, EEdgeFace.BOTTOM),
  profile: fc.oneof(
    fc.double({ min: 0.3, max: 1.5, noNaN: true }).map((radius) => ({
      kind: EEdgeProfileKind.ROUNDED,
      radius,
    })),
    fc.double({ min: 2, max: 8, noNaN: true }).map((width) => ({
      kind: EEdgeProfileKind.FLAT,
      width,
      edgeThickness: 0.5,
    })),
    fc.double({ min: 2, max: 8, noNaN: true }).map((width) => ({
      kind: EEdgeProfileKind.CONCAVE,
      width,
      edgeThickness: 0.5,
      radius: width + 20,
    })),
  ),
});

/**
 * Cotes basse et haute d'une coupe à une abscisse : extrêmes des croisements de ses arêtes
 * avec la verticale.
 *
 * @param polygons - Polygones de la coupe.
 * @param abscissa - Abscisse le long de la droite de coupe (mm).
 * @returns Les deux cotes, ou `undefined` si la verticale ne croise rien.
 */
function sectionHeights(
  polygons: readonly (readonly IVec2[])[],
  abscissa: number,
): { readonly top: number; readonly bottom: number } | undefined {
  const crossings = polygons.flatMap((polygon) =>
    polygon.flatMap((a, index) => {
      const b = polygon[(index + 1) % polygon.length] ?? a;
      if ((a.x - abscissa) * (b.x - abscissa) > 0 || a.x === b.x) return [];
      return [a.y + ((abscissa - a.x) / (b.x - a.x)) * (b.y - a.y)];
    }),
  );
  if (crossings.length === 0) return undefined;
  return { top: Math.max(...crossings), bottom: Math.min(...crossings) };
}

describe("sectionPart", () => {
  it("coupe la plaque de part et d'autre du trou", () => {
    const { polygons } = sectionPart(PLATE, { from: vec2(-10, 20), to: vec2(70, 20) });
    expect(polygons).toHaveLength(2);
    const areas = polygons.map((polygon) => polygonArea(polygon)).sort((a, b) => a - b);
    expect(areas[0]).toBeCloseTo(14 * 4, 1);
    expect(areas[1]).toBeCloseTo(34 * 4, 1);
    const xs = polygons.flat().map(({ x }) => x);
    expect(Math.min(...xs)).toBeCloseTo(10, 5);
    expect(Math.max(...xs)).toBeCloseTo(70, 5);
  });

  it("ne donne aucun polygone hors de la pièce", () => {
    expect(sectionPart(PLATE, { from: vec2(0, 50), to: vec2(1, 50) }).polygons).toEqual([]);
  });

  it("refuse une droite de longueur nulle", () => {
    expect(() => sectionPart(PLATE, { from: vec2(1, 1), to: vec2(1, 1) })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("suit le pli de la bissectrice d'un coin saillant profilé", () => {
    const part = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
      volume: createExtrusion(3.476851137238555, [
        {
          id: "t",
          faces: EEdgeFace.BOTTOM,
          profile: { kind: EEdgeProfileKind.FLAT, width: 2, edgeThickness: 0.5 },
        },
      ]),
    });
    const { polygons } = sectionPart(part, { from: vec2(-10, 39), to: vec2(70, 39) });
    expect(sectionHeights(polygons, 11)?.bottom).toBeCloseTo(
      surfaceHeightsAt(part, vec2(1, 39))?.bottom ?? 0,
      6,
    );
  });

  // Chaque essai maille la plaque à la finesse par défaut (≈ 0,2 s, plusieurs secondes sous
  // instrumentation de couverture) : le délai global de 20 s ne suffit pas quand toute la
  // suite tourne en parallèle.
  it(
    "donne, en chaque point de la pièce, les cotes de surfaceHeightsAt (propriété)",
    { timeout: 60_000 },
    async () => {
      await fc.assert(
        fc.property(
          fc.double({ min: 2, max: 8, noNaN: true }),
          TREATMENT,
          fc.double({ min: 1, max: 59, noNaN: true }),
          fc.double({ min: 1, max: 39, noNaN: true }),
          (thickness, treatment, x, y) => {
            const part = createPart(createContour(createRectanglePath(vec2(0, 0), 60, 40)), {
              volume: createExtrusion(thickness, [treatment]),
            });
            const { polygons } = sectionPart(part, { from: vec2(-10, y), to: vec2(70, y) });
            const section = sectionHeights(polygons, x + 10);
            const heights = surfaceHeightsAt(part, vec2(x, y));
            expect(section).toBeDefined();
            expect(heights).toBeDefined();
            expect(Math.abs((section?.top ?? 0) - (heights?.top ?? 0))).toBeLessThan(0.2);
            expect(Math.abs((section?.bottom ?? 0) - (heights?.bottom ?? 0))).toBeLessThan(0.2);
          },
        ),
        { numRuns: 25 },
      );
    },
  );
});
