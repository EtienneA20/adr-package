import { describe, expect, it } from "vitest";

import { itemAt } from "../../assert";
import { contourArea } from "../../measure";
import { vec2 } from "../../vector";
import { polylinePath } from "./polyline-path";

let counter = 0;
const createId = () => `p${String((counter += 1))}`;
const vertex = (x: number, y: number, bulge = 0) => ({ position: vec2(x, y), bulge });

describe("polylinePath", () => {
  it("relie des segments droits, ouverts ou fermés", () => {
    const open = polylinePath([vertex(0, 0), vertex(10, 0), vertex(10, 5)], false, 0.001, createId);
    expect(open?.closed).toBe(false);
    expect(open?.anchors.map(({ position }) => position)).toEqual([
      vec2(0, 0),
      vec2(10, 0),
      vec2(10, 5),
    ]);
    const square = polylinePath(
      [vertex(0, 0), vertex(10, 0), vertex(10, 10), vertex(0, 10)],
      true,
      0.001,
      createId,
    );
    expect(square?.anchors).toHaveLength(4);
    expect(contourArea({ outer: square ?? itemAt([], 0), holes: [] })).toBeCloseTo(100, 12);
  });

  it("pose des arcs exacts aux renflements, extrémités comprises", () => {
    // Boutonnière : deux demi-cercles (renflement 1) et deux droites.
    const slot = polylinePath(
      [vertex(0, 0), vertex(20, 0, 1), vertex(20, 10), vertex(0, 10, 1)],
      true,
      0.001,
      createId,
    );
    expect(slot?.closed).toBe(true);
    expect(slot?.anchors.filter(({ arc }) => arc !== undefined).length).toBeGreaterThanOrEqual(4);
    expect(slot?.anchors[0]?.position).toEqual(vec2(0, 0));
    const area = contourArea({ outer: slot ?? itemAt([], 0), holes: [] });
    expect(area).toBeCloseTo(200 + Math.PI * 25, 2);
  });

  it("ignore les doublons, y compris le premier sommet répété à la fin", () => {
    const path = polylinePath(
      [vertex(0, 0), vertex(0, 0), vertex(10, 0), vertex(10, 10), vertex(0, 0)],
      true,
      0.001,
      createId,
    );
    expect(path?.anchors).toHaveLength(3);
  });

  it("ne donne rien sous deux sommets distincts", () => {
    expect(polylinePath([vertex(1, 1), vertex(1, 1)], false, 0.001, createId)).toBeUndefined();
    expect(polylinePath([], true, 0.001, createId)).toBeUndefined();
  });
});
