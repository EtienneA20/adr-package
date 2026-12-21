import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { vec2 } from "../../vector";
import { arcBulge, bulgeArc } from "./bulge-arc";

describe("bulgeArc", () => {
  it("donne un demi-cercle direct pour un renflement de 1", () => {
    const arc = bulgeArc(vec2(0, 0), vec2(10, 0), 1);
    expect(arc.center.x).toBeCloseTo(5, 12);
    expect(arc.center.y).toBeCloseTo(0, 12);
    expect(arc.radius).toBeCloseTo(5, 12);
    expect(arc.startAngle).toBeCloseTo(Math.PI, 12);
    expect(arc.sweepAngle).toBeCloseTo(Math.PI, 12);
  });

  it("relie exactement les deux extrémités, dans les deux sens et pour de grands arcs", async () => {
    await fc.assert(
      fc.property(
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.double({ min: -50, max: 50, noNaN: true }),
        fc.double({ min: 0.01, max: 20, noNaN: true }),
        fc.boolean(),
        (x, y, magnitude, negative) => {
          const from = vec2(x, y);
          const to = vec2(x + 7, y - 3);
          const bulge = negative ? -magnitude : magnitude;
          const { center, radius, startAngle, sweepAngle } = bulgeArc(from, to, bulge);
          const end = startAngle + sweepAngle;
          expect(center.x + radius * Math.cos(startAngle)).toBeCloseTo(from.x, 6);
          expect(center.y + radius * Math.sin(startAngle)).toBeCloseTo(from.y, 6);
          expect(center.x + radius * Math.cos(end)).toBeCloseTo(to.x, 6);
          expect(center.y + radius * Math.sin(end)).toBeCloseTo(to.y, 6);
          expect(arcBulge(sweepAngle)).toBeCloseTo(bulge, 9);
        },
      ),
    );
  });
});
