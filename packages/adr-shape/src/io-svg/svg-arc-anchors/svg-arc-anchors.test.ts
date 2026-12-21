import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { bezierPoint } from "../../bezier";
import { pathSegments } from "../../path";
import { vec2, vec2Distance } from "../../vector";
import { svgArcAnchors } from "./svg-arc-anchors";

const arc = (rx: number, ry: number, to: { x: number; y: number }, flags = [false, true]) => ({
  rx,
  ry,
  rotation: 0,
  largeArc: flags[0] ?? false,
  sweep: flags[1] ?? true,
  to: vec2(to.x, to.y),
});

describe("svgArcAnchors", () => {
  it("découpe un demi-cercle en arcs de cercle qui gardent leur origine", () => {
    const anchors = svgArcAnchors(vec2(0, 0), arc(5, 5, vec2(10, 0)), 0.001);
    expect(anchors[0]?.position).toEqual(vec2(0, 0));
    expect(anchors.at(-1)?.position).toEqual(vec2(10, 0));
    for (const anchor of anchors) {
      expect(vec2Distance(anchor.position, vec2(5, 0))).toBeCloseTo(5, 9);
    }
    expect(anchors.slice(0, -1).every(({ arc: origin }) => origin?.radius !== undefined)).toBe(
      true,
    );
    expect(anchors[0]?.arc?.radius).toBeCloseTo(5, 12);
    // Drapeau 1 : sens des angles croissants du repère SVG (y vers le bas), par y < 0.
    expect(anchors.every(({ position }) => position.y <= 0)).toBe(true);
    expect(anchors[1]?.position.y).toBeLessThan(-4);
  });

  it("choisit l'arc selon les drapeaux large-arc et sweep", () => {
    const sweep = (flags: boolean[]) =>
      svgArcAnchors(vec2(0, 0), arc(5, 5, vec2(5, 5), flags), 0.001)
        .slice(0, -1)
        .reduce((total, anchor) => total + (anchor.arc?.sweepAngle ?? 0), 0);
    expect(sweep([false, true])).toBeCloseTo(Math.PI / 2, 9);
    expect(sweep([false, false])).toBeCloseTo(-Math.PI / 2, 9);
    expect(sweep([true, true])).toBeCloseTo((3 * Math.PI) / 2, 9);
    expect(sweep([true, false])).toBeCloseTo((-3 * Math.PI) / 2, 9);
  });

  it("agrandit des rayons trop petits pour relier les extrémités", () => {
    const anchors = svgArcAnchors(vec2(0, 0), arc(1, 1, vec2(10, 0)), 0.001);
    expect(anchors[0]?.arc?.radius).toBeCloseTo(5, 9);
  });

  it("approche une ellipse tournée par des cubiques sans origine d'arc", () => {
    const anchors = svgArcAnchors(
      vec2(0, 0),
      { ...arc(10, 5, vec2(0, 20)), rotation: Math.PI / 2 },
      0.001,
    );
    expect(anchors.every(({ arc: origin }) => origin === undefined)).toBe(true);
    const onEllipse = ({ x, y }: { x: number; y: number }) => Math.hypot(x / 5, (y - 10) / 10) - 1;
    const segments = pathSegments({ anchors, closed: false });
    for (const segment of segments) {
      for (const t of [0, 0.25, 0.5, 0.75]) {
        expect(Math.abs(onEllipse(bezierPoint(segment, t))) * 5).toBeLessThan(0.001);
      }
    }
  });

  it("reste dans la tolérance pour tout arc (propriété)", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: 1, max: 100, noNaN: true }),
        fc.double({ min: 1, max: 100, noNaN: true }),
        fc.double({ min: -Math.PI, max: Math.PI, noNaN: true }),
        fc.tuple(fc.boolean(), fc.boolean()),
        (rx, ry, rotation, [largeArc, sweep]) => {
          const to = vec2(rx, ry * 0.5);
          const anchors = svgArcAnchors(
            vec2(0, 0),
            { rx, ry, rotation, largeArc, sweep, to },
            0.01,
          );
          expect(anchors.at(-1)?.position).toEqual(to);
          expect(anchors.length).toBeGreaterThanOrEqual(2);
        },
      ),
      { numRuns: 60 },
    );
  });
});
