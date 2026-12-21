import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { gridSegment, segmentParameter, SegmentGrid, type IGridSegment } from "./segment-grid";

describe("gridSegment et segmentParameter", () => {
  it("projette un point sur la droite du segment, sans borner le paramètre", () => {
    const segment = gridSegment({ x: 0, y: 0 }, { x: 10, y: 0 });
    expect(segmentParameter(5, 3, segment)).toBe(0.5);
    expect(segmentParameter(-5, 0, segment)).toBe(-0.5);
    expect(segmentParameter(15, 0, segment)).toBe(1.5);
  });

  it("donne 0 pour un segment nul ou si court que son inverse déborde", () => {
    const point = gridSegment({ x: 2, y: 2 }, { x: 2, y: 2 });
    expect(point.inverse).toBe(0);
    expect(segmentParameter(7, 1, point)).toBe(0);
    expect(gridSegment({ x: 0, y: 0 }, { x: 1e-170, y: 0 }).inverse).toBe(0);
  });
});

describe("SegmentGrid", () => {
  const segments = [
    { ...gridSegment({ x: 0, y: 0 }, { x: 100, y: 0 }), name: "bas" },
    { ...gridSegment({ x: 0, y: 30 }, { x: 100, y: 30 }), name: "haut" },
  ];

  it("trouve le segment le plus proche et range le carré de sa distance", () => {
    const grid = new SegmentGrid(segments, 20);
    expect(grid.nearest(50, 10)?.name).toBe("bas");
    expect(grid.distance2).toBeCloseTo(100, 12);
    expect(grid.nearest(50, 25)?.name).toBe("haut");
    expect(grid.distance2).toBeCloseTo(25, 12);
  });

  it("ne trouve rien à cutoff et au-delà", () => {
    const grid = new SegmentGrid(segments, 5);
    expect(grid.nearest(50, 15)).toBeUndefined();
    expect(grid.distance2).toBe(Infinity);
    expect(grid.nearest(-500, -500)).toBeUndefined();
  });

  it("donne le même résultat qu'une recherche exhaustive", async () => {
    const point = fc.record({
      x: fc.double({ min: -50, max: 50, noNaN: true }),
      y: fc.double({ min: -50, max: 50, noNaN: true }),
    });
    await fc.assert(
      fc.property(
        fc.array(fc.tuple(point, point), { minLength: 1, maxLength: 12 }),
        point,
        (pairs, query) => {
          const all = pairs.map(([a, b]) => gridSegment(a, b));
          const grid = new SegmentGrid(all, 15);
          const distances = all.map((segment) => {
            const t = Math.min(1, Math.max(0, segmentParameter(query.x, query.y, segment)));
            return Math.hypot(
              query.x - (segment.ax + t * segment.dx),
              query.y - (segment.ay + t * segment.dy),
            );
          });
          const exact = Math.min(...distances);
          const found = grid.nearest(query.x, query.y);
          expect(found === undefined ? Infinity : Math.sqrt(grid.distance2)).toBeCloseTo(
            exact < 15 ? exact : Infinity,
            9,
          );
        },
      ),
    );
  });

  it("garde une grille modeste pour un profil minuscule sur une pièce immense", () => {
    const [far, side] = [1_000_000, { x: 0, y: 0 }];
    const diagonal = { ...gridSegment(side, { x: far, y: far }), name: "diagonale" };
    const vertical = { ...gridSegment({ x: far, y: 0 }, { x: far, y: far }), name: "bord" };
    const grid = new SegmentGrid([diagonal, vertical], 2);
    expect(grid.nearest(400_001, 400_000)?.name).toBe("diagonale");
    expect(grid.distance2).toBeCloseTo(0.5, 6);
    expect(grid.nearest(far - 1, 1234)?.name).toBe("bord");
    // Les cases dépassent la distance de recherche, pas la recherche.
    expect(grid.nearest(far - 3, 1234)).toBeUndefined();
  });

  it("accepte une liste de segments vide", () => {
    const grid = new SegmentGrid<IGridSegment>([], 1);
    expect(grid.nearest(0, 0)).toBeUndefined();
  });
});
