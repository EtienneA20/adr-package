import { describe, expect, it } from "vitest";

import { triangulateLoops } from "./triangulate-loops";

/**
 * Aire totale des triangles (positive si tous sont dans le sens trigonométrique).
 *
 * @param result - Triangulation.
 * @returns L'aire.
 */
function totalArea(result: ReturnType<typeof triangulateLoops>): number {
  const { mesh } = result;
  let area = 0;
  for (let triangle = 0; triangle < mesh.triangleCount; triangle++) {
    const [a, b, c] = mesh.vertices(triangle).map((vertex) => ({
      x: mesh.xs[vertex] ?? 0,
      y: mesh.ys[vertex] ?? 0,
    })) as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }];
    area += ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2;
  }
  return area;
}

/**
 * Sommets d'une boucle du pourtour, en suivant le chaînage.
 *
 * @param result - Triangulation.
 * @param start - Premier sommet.
 * @returns Les sommets.
 */
function loopOf(result: ReturnType<typeof triangulateLoops>, start: number): number[] {
  const loop = [start];
  for (
    let vertex = result.mesh.nextOnBoundary(start);
    vertex !== start;
    vertex = result.mesh.nextOnBoundary(vertex)
  ) {
    loop.push(vertex);
  }
  return loop;
}

describe("triangulateLoops", () => {
  it("triangule un contour percé dans le sens trigonométrique", () => {
    const result = triangulateLoops([
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
      ],
      [
        { x: 3, y: 3 },
        { x: 3, y: 7 },
        { x: 7, y: 7 },
        { x: 7, y: 3 },
      ],
    ]);
    expect(totalArea(result)).toBeCloseTo(100 - 16, 9);
    expect(result.loopStarts).toEqual([0, 4]);
    expect(loopOf(result, 0)).toEqual([0, 1, 2, 3]);
    expect(loopOf(result, 4)).toEqual([4, 5, 6, 7]);
  });

  it("remet les sommets alignés qu'earcut écarte d'un trou", () => {
    const result = triangulateLoops([
      [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
      ],
      [
        { x: 2, y: 2 },
        { x: 2, y: 5 },
        { x: 2, y: 8 },
        { x: 8, y: 8 },
        { x: 8, y: 2 },
      ],
    ]);
    expect(loopOf(result, 4)).toEqual([4, 5, 6, 7, 8]);
    expect(totalArea(result)).toBeCloseTo(100 - 36, 9);
  });

  it("oriente les triangles dans le sens trigonométrique quel que soit le sens d'earcut", () => {
    const clockwise = triangulateLoops([
      [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 10, y: 10 },
        { x: 10, y: 0 },
      ],
    ]);
    expect(totalArea(clockwise)).toBeCloseTo(100, 9);
  });

  it("rend une triangulation vide pour un contour plat", () => {
    const result = triangulateLoops([
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 0 },
      ],
    ]);
    expect(result.mesh.triangleCount).toBe(0);
  });
});
