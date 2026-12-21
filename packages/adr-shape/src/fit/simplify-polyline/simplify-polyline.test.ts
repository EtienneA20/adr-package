import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { pointArbitrary } from "../../test-utils";
import { vec2, vec2Distance, vec2Dot, vec2Lerp, vec2Sub, type IVec2 } from "../../vector";
import { simplifyPolyline } from "./simplify-polyline";

/**
 * Distance d'un point à une polyligne.
 *
 * @param point - Point.
 * @param polyline - Polyligne.
 * @returns La distance.
 */
function distanceToPolyline(point: IVec2, polyline: readonly IVec2[]): number {
  return Math.min(
    ...polyline.slice(1).map((b, index) => {
      const a = polyline[index]!;
      const ab = vec2Sub(b, a);
      const squared = vec2Dot(ab, ab);
      const u =
        squared === 0 ? 0 : Math.min(1, Math.max(0, vec2Dot(vec2Sub(point, a), ab) / squared));
      return vec2Distance(point, vec2Lerp(a, b, u));
    }),
  );
}

describe("simplifyPolyline", () => {
  it("retire les points proches de la droite et garde les extrémités", () => {
    expect(simplifyPolyline([vec2(0, 0), vec2(5, 0.01), vec2(10, 0)], 0.1)).toEqual([
      vec2(0, 0),
      vec2(10, 0),
    ]);
    expect(simplifyPolyline([vec2(0, 0), vec2(5, 3), vec2(10, 0)], 0.1)).toHaveLength(3);
  });

  it("garde une polyligne trop courte telle quelle", () => {
    expect(simplifyPolyline([vec2(1, 2)], 1)).toEqual([vec2(1, 2)]);
  });

  it("ne retire avec une tolérance nulle que les points alignés", () => {
    expect(simplifyPolyline([vec2(0, 0), vec2(1, 0), vec2(2, 0), vec2(2, 1)], 0)).toEqual([
      vec2(0, 0),
      vec2(2, 0),
      vec2(2, 1),
    ]);
  });

  it("gère une boucle dont les extrémités sont confondues", () => {
    expect(simplifyPolyline([vec2(0, 0), vec2(5, 0), vec2(5, 5), vec2(0, 0)], 0.1)).toHaveLength(4);
  });

  it("laisse chaque point retiré à moins de la tolérance du résultat", async () => {
    await fc.assert(
      fc.property(
        fc.array(pointArbitrary(100), { minLength: 2, maxLength: 40 }),
        fc.double({ min: 0, max: 20, noNaN: true }),
        (points, tolerance) => {
          const simplified = simplifyPolyline(points, tolerance);
          expect(simplified[0]).toBe(points[0]);
          expect(simplified.at(-1)).toBe(points.at(-1));
          for (const point of points)
            expect(distanceToPolyline(point, simplified)).toBeLessThanOrEqual(tolerance + 1e-9);
        },
      ),
    );
  });

  it("lève INVALID_ARGUMENT pour une tolérance négative", () => {
    expect(() => simplifyPolyline([], -1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
