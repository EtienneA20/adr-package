import { describe, expect, it } from "vitest";

import { parsePathData } from "../../svg-path-data";
import { vec2 } from "../../vector";
import { buildSubpaths } from "./subpath-builder";

const build = (data: string) => buildSubpaths(parsePathData(data), 0.001);
const positions = (data: string) =>
  build(data).subpaths.map(({ anchors, closed }) => ({
    closed,
    points: anchors.map(({ position }) => [position.x, position.y]),
  }));

describe("buildSubpaths", () => {
  it("assemble droites et fermetures en sous-tracés", () => {
    expect(positions("M0 0 L10 0 L10 10 Z M20 0 L30 0")).toEqual([
      {
        closed: true,
        points: [
          [0, 0],
          [10, 0],
          [10, 10],
        ],
      },
      {
        closed: false,
        points: [
          [20, 0],
          [30, 0],
        ],
      },
    ]);
  });

  it("ferme un sous-tracé qui revient à son départ et fond ses extrémités", () => {
    const [subpath] = build("M0 0 L10 0 C10 5 5 10 0 10 C-2 8 -2 2 0 0").subpaths;
    expect(subpath?.closed).toBe(true);
    expect(subpath?.anchors).toHaveLength(3);
    expect(subpath?.anchors[0]?.handleIn).toEqual(vec2(-2, 2));
  });

  it("donne aux cubiques des poignées relatives", () => {
    const [subpath] = build("M0 0 C0 2 4 2 4 0").subpaths;
    expect(subpath?.anchors.map(({ handleIn, handleOut }) => [handleIn, handleOut])).toEqual([
      [vec2(0, 0), vec2(0, 2)],
      [vec2(0, 2), vec2(0, 0)],
    ]);
  });

  it("omet les segments de longueur nulle et les sous-tracés trop courts", () => {
    expect(positions("M0 0 L0 0 C0 0 0 0 0 0 L5 0 M9 9 Z M7 7")).toEqual([
      {
        closed: false,
        points: [
          [0, 0],
          [5, 0],
        ],
      },
    ]);
    // Aller-retour : deux ancres fermées, d'aire nulle (écarté au regroupement en contours).
    expect(positions("M0 0 L5 0 L0 0 Z")).toEqual([
      {
        closed: true,
        points: [
          [0, 0],
          [5, 0],
        ],
      },
    ]);
    // Une boucle (contrôle non nul) revient au même point mais garde sa forme.
    expect(build("M0 0 C0 0 0 1 0 0 L5 0").subpaths[0]?.anchors).toHaveLength(3);
  });

  it("fond les arcs dans le sous-tracé et signale les arcs elliptiques", () => {
    const circle = build("M10 5 A5 5 0 0 1 0 5 A5 5 0 0 1 10 5 Z");
    expect(circle.elliptic).toBe(false);
    const [path] = circle.subpaths;
    expect(path?.closed).toBe(true);
    expect(path?.anchors.every(({ arc }) => arc?.radius !== undefined)).toBe(true);
    const ellipse = build("M0 0 A10 5 0 0 1 20 0 L0 0");
    expect(ellipse.elliptic).toBe(true);
    expect(ellipse.subpaths[0]?.anchors.every(({ arc }) => arc === undefined)).toBe(true);
  });

  it("écarte une boucle d'une seule ancre", () => {
    expect(build("M0 0 C0 1 1 1 0 0 Z").subpaths).toEqual([]);
  });

  it("renvoie une liste vide sans segment", () => {
    expect(build("")).toEqual({ subpaths: [], elliptic: false });
  });
});
