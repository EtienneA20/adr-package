import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { flattenPath } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { findCrossings, pathEdges } from "./edge-sweep";

/**
 * Côtés d'un polygone fermé.
 *
 * @param points - Sommets.
 * @param path - Index du tracé.
 * @returns Les côtés.
 */
function edgesOf(points: Parameters<typeof createPolylinePath>[0], path = 0) {
  return pathEdges(flattenPath(createPolylinePath(points, { createId: sequentialIds() })), path);
}

describe("pathEdges", () => {
  it("crée un côté par paire de sommets, fermeture comprise", () => {
    const edges = edgesOf([vec2(0, 0), vec2(10, 0), vec2(10, 5)]);
    expect(edges).toHaveLength(3);
    expect(edges[2]).toMatchObject({
      start: vec2(10, 5),
      end: vec2(0, 0),
      index: 2,
      count: 3,
      minX: 0,
      maxY: 5,
    });
    expect(edges[1]?.location).toEqual({ anchorId: "a1", t: 0 });
  });

  it("écarte les côtés de longueur nulle", () => {
    const edges = edgesOf([vec2(0, 0), vec2(10, 0), vec2(10, 0), vec2(10, 5)]);
    expect(edges).toHaveLength(3);
    expect(edges.map((edge) => edge.index)).toEqual([0, 1, 2]);
  });
});

describe("findCrossings", () => {
  it("ne signale rien pour un polygone simple", () => {
    expect(findCrossings(edgesOf([vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)]))).toEqual(
      [],
    );
  });

  it("trouve le croisement d'un nœud papillon", () => {
    const crossings = findCrossings(edgesOf([vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)]));
    expect(crossings).toHaveLength(1);
    expect(crossings[0]?.point).toEqual(vec2(5, 5));
  });

  it("trouve les croisements entre deux tracés", () => {
    const a = edgesOf([vec2(0, 0), vec2(10, 0), vec2(10, 10), vec2(0, 10)], 0);
    const b = edgesOf([vec2(5, 5), vec2(15, 5), vec2(15, 8), vec2(5, 8)], 1);
    const crossings = findCrossings([...a, ...b]);
    expect(crossings).toHaveLength(2);
    expect(crossings.every((crossing) => crossing.first.path !== crossing.second.path)).toBe(true);
  });

  it("ignore les côtés éloignés en y", () => {
    const a = edgesOf([vec2(0, 0), vec2(10, 0), vec2(10, 1)], 0);
    const b = edgesOf([vec2(0, 20), vec2(10, 20), vec2(10, 21)], 1);
    expect(findCrossings([...a, ...b])).toEqual([]);
    expect(findCrossings([...b, ...a])).toEqual([]);
  });

  it("teste les côtés dont les boîtes se chevauchent sans qu'ils se coupent", () => {
    const triangle = edgesOf([vec2(0, 0), vec2(10, 0), vec2(0, 10)], 0);
    const box = edgesOf([vec2(7, 7), vec2(8, 7), vec2(8, 8), vec2(7, 8)], 1);
    expect(findCrossings([...triangle, ...box])).toEqual([]);
  });
});
