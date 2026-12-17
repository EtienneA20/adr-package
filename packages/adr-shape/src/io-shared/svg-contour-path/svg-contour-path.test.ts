import { describe, expect, it } from "vitest";

import { createArcPath, createPath, createPolylinePath } from "../../create";
import { EAnchorKind } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { svgContourPathData } from "./svg-contour-path";

const flip = ({ x, y }: { x: number; y: number }) => vec2(x, -y);

describe("svgContourPathData", () => {
  it("écrit les segments droits en L, y retourné, et ferme le tracé", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 5)]);
    expect(svgContourPathData(path, flip, 2)).toBe("M 0 0 L 10 0 L 10 -5 L 0 0 Z");
  });

  it("écrit les arcs en A, sens inversé par le retournement, et les cubiques en C", () => {
    const arc = createArcPath(
      { center: vec2(0, 0), radius: 5, startAngle: 0, sweepAngle: Math.PI },
      { createId: sequentialIds() },
    ).anchors;
    const cubic = {
      id: "c",
      position: vec2(-5, 0),
      handleIn: vec2(0, 0),
      handleOut: vec2(2, -3),
      kind: EAnchorKind.CORNER,
    };
    const data = svgContourPathData(createPath([...arc.slice(0, -1), cubic], true), flip, 3);
    expect(data).toMatch(/^M 5 0 A 5 5 0 0 0 /);
    expect(data).toContain("C -3 3 ");
    expect(data.endsWith(" Z")).toBe(true);
  });
});
