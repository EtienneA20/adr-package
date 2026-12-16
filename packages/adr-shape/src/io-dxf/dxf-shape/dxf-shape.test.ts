import { describe, expect, it } from "vitest";

import {
  createArcPath,
  createCirclePath,
  createPath,
  createPolylinePath,
  createRectanglePath,
} from "../../create";
import { EAnchorKind, type IAnchor, type IPath } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { exactShapes, flatShape } from "./dxf-shape";

const anchor = (x: number, y: number, handle = 0): IAnchor => ({
  id: `${String(x)},${String(y)}`,
  position: vec2(x, y),
  handleIn: vec2(-handle, 0),
  handleOut: vec2(handle, 0),
  kind: EAnchorKind.SYMMETRIC,
});

/** Tracé fermé : un segment droit puis trois cubiques libres. */
const mixed: IPath = createPath(
  [anchor(0, 0), anchor(10, 0), anchor(10, 10, 3), anchor(0, 10, 3)],
  true,
);

describe("flatShape", () => {
  it("écrit un cercle complet en cercle", () => {
    expect(flatShape(createCirclePath(vec2(3, 4), 5), 0.01)).toEqual({
      kind: "circle",
      center: vec2(3, 4),
      radius: 5,
    });
  });

  it("écrit un rectangle arrondi en polyligne fermée à renflements exacts", () => {
    const shape = flatShape(createRectanglePath(vec2(0, 0), 40, 20, { cornerRadius: 5 }), 0.01);
    expect(shape.kind).toBe("polyline");
    const bulges =
      shape.kind === "polyline"
        ? shape.vertices.map(({ bulge }) => bulge).filter((bulge) => bulge !== 0)
        : [];
    expect(bulges.length).toBeGreaterThan(0);
    expect(bulges.reduce((sum, bulge) => sum + 4 * Math.atan(bulge), 0)).toBeCloseTo(
      2 * Math.PI,
      9,
    );
  });

  it("aplatit les cubiques libres en sommets droits", () => {
    const shape = flatShape(mixed, 0.01);
    expect(shape.kind === "polyline" && shape.closed).toBe(true);
    expect(shape.kind === "polyline" ? shape.vertices.length : 0).toBeGreaterThan(4);
  });

  it("n'écrit pas en cercle des arcs de centres différents ou qui ne font pas le tour", () => {
    const half = (center: number) =>
      createArcPath(
        { center: vec2(center, 0), radius: 5, startAngle: 0, sweepAngle: Math.PI },
        { createId: sequentialIds(String(center)) },
      ).anchors;
    const lens = createPath([...half(0).slice(0, -1), ...half(0.5).slice(0, -1)], true);
    expect(flatShape(lens, 0.01).kind).toBe("polyline");
    const partial = createPath(
      createArcPath(
        { center: vec2(0, 0), radius: 5, startAngle: 0, sweepAngle: Math.PI },
        { createId: sequentialIds() },
      ).anchors.map((item) => ({
        ...item,
        arc: item.arc ?? {
          center: vec2(0, 0),
          radius: 5,
          startAngle: Math.PI,
          sweepAngle: Math.PI / 2,
        },
      })),
      true,
    );
    expect(flatShape(partial, 0.01).kind).toBe("polyline");
  });
});

describe("exactShapes", () => {
  it("garde un polygone en une seule polyligne fermée", () => {
    const [shape, ...rest] = exactShapes(createPolylinePath([vec2(0, 0), vec2(5, 0), vec2(0, 5)]));
    expect(rest).toEqual([]);
    expect(shape?.kind === "polyline" && shape.closed).toBe(true);
  });

  it("découpe un tracé mixte en polyligne et spline mises bout à bout", () => {
    const shapes = exactShapes(mixed);
    expect(shapes.map(({ kind }) => kind)).toEqual(["polyline", "spline"]);
    const [polyline, spline] = shapes;
    const vertices = polyline?.kind === "polyline" ? polyline.vertices : [];
    expect(vertices.map(({ position }) => position)).toEqual([vec2(0, 0), vec2(10, 0)]);
    const controls = spline?.kind === "spline" ? spline.controls : [];
    expect(controls).toHaveLength(10);
    expect(controls.slice(0, 4)).toEqual([vec2(10, 0), vec2(10, 0), vec2(7, 10), vec2(10, 10)]);
    expect(controls.at(-1)).toEqual(vec2(0, 0));
  });

  it("écrit un tracé entièrement courbe en une seule spline", () => {
    const round = createPath([anchor(0, 0, 4), anchor(10, 10, -4)], true);
    const shapes = exactShapes(round);
    expect(shapes).toHaveLength(1);
    expect(shapes[0]?.kind === "spline" ? shapes[0].controls : []).toHaveLength(7);
  });
});
