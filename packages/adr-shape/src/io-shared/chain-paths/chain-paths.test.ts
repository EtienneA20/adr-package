import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { itemAt } from "../../assert";
import { createArcPath, createPolylinePath } from "../../create";
import { reversePath } from "../../edit";
import { contourArea } from "../../measure";
import type { IPath } from "../../path";
import { vec2, type IVec2 } from "../../vector";
import { chainPaths } from "./chain-paths";

let counter = 0;
const createId = () => `n${String((counter += 1))}`;
const line = (from: IVec2, to: IVec2): IPath =>
  createPolylinePath([from, to], { closed: false, createId });
const area = (path: IPath) => Math.abs(contourArea({ outer: path, holes: [] }));

const A = vec2(0, 0);
const B = vec2(10, 0);
const C = vec2(10, 10);
const D = vec2(0, 10);

describe("chainPaths", () => {
  it("referme un carré de lignes dans le désordre et à l'envers", () => {
    const { closed, openCount } = chainPaths(
      [line(C, D), line(B, A), line(B, C), line(A, D)],
      0.01,
    );
    expect(openCount).toBe(0);
    expect(closed).toHaveLength(1);
    expect(closed[0]?.anchors).toHaveLength(4);
    expect(area(itemAt(closed, 0))).toBeCloseTo(100, 9);
  });

  it("soude des extrémités proches, même de part et d'autre d'une cellule", () => {
    const { closed } = chainPaths(
      [line(vec2(0.0099, 0), B), line(B, C), line(C, vec2(0.0101, 0.004))],
      0.01,
    );
    expect(closed).toHaveLength(1);
    expect(closed[0]?.anchors[0]?.position).toEqual(vec2(0.0099, 0));
  });

  it("garde les arcs d'une boutonnière, parcourus dans un sens ou dans l'autre", () => {
    const top = createArcPath(
      { center: vec2(10, 5), radius: 5, startAngle: -Math.PI / 2, sweepAngle: Math.PI },
      { createId },
    );
    const bottom = reversePath(
      createArcPath(
        { center: vec2(0, 5), radius: 5, startAngle: Math.PI / 2, sweepAngle: Math.PI },
        { createId },
      ),
    );
    const { closed } = chainPaths(
      [line(vec2(0, 0), vec2(10, 0)), top, line(vec2(10, 10), vec2(0, 10)), bottom],
      0.01,
    );
    expect(closed).toHaveLength(1);
    const arcs = itemAt(closed, 0).anchors.filter((anchor) => anchor.arc !== undefined);
    expect(arcs.length).toBeGreaterThanOrEqual(4);
    expect(area(itemAt(closed, 0))).toBeCloseTo(100 + Math.PI * 25, 1);
  });

  it("compte une suite ouverte une seule fois, quel que soit le morceau de départ", () => {
    const { closed, openCount } = chainPaths([line(B, C), line(A, B), line(C, D)], 0.01);
    expect(closed).toEqual([]);
    expect(openCount).toBe(1);
  });

  it("referme tout polygone découpé en côtés mélangés", async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 3, max: 12 }),
        fc.array(fc.boolean(), { minLength: 12, maxLength: 12 }),
        fc.integer({ min: 0, max: 1000 }),
        (sides, flips, seed) => {
          const points = Array.from({ length: sides }, (_, index) => {
            const angle = (2 * Math.PI * index) / sides;
            return vec2(20 * Math.cos(angle), 20 * Math.sin(angle));
          });
          const edges = points.map((point, index) => {
            const next = itemAt(points, (index + 1) % sides);
            return flips[index] ? line(next, point) : line(point, next);
          });
          const shuffled = edges.map((edge, index) => edges[(index * 7 + seed) % sides] ?? edge);
          const unique = [...new Set(shuffled)];
          const { closed, openCount } = chainPaths(unique.length === sides ? unique : edges, 0.01);
          expect(openCount).toBe(0);
          expect(closed).toHaveLength(1);
          const expected = 0.5 * sides * 400 * Math.sin((2 * Math.PI) / sides);
          expect(area(itemAt(closed, 0))).toBeCloseTo(expected, 6);
        },
      ),
    );
  });
});
