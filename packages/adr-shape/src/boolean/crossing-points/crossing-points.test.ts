import { describe, expect, it } from "vitest";

import { createPolylinePath } from "../../create";
import { samplePath } from "../../path";
import { sequentialIds, square } from "../../test-utils";
import { vec2 } from "../../vector";
import { crossingPoints } from "./crossing-points";

describe("crossingPoints", () => {
  it("ignore les croisements d'un tracé avec lui-même", () => {
    const eight = createPolylinePath([vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 10)], {
      createId: sequentialIds("e"),
      closed: true,
    });
    const points = crossingPoints(eight, square("a", vec2(8, -5), 20)).map(
      ({ onA }) => samplePath(eight, onA).point,
    );
    expect(points).toHaveLength(2);
    for (const { x } of points) expect(x).toBeCloseTo(8, 9);
  });
});
