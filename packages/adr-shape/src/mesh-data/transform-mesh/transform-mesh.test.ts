import { describe, expect, it } from "vitest";

import { boxMesh } from "../../test-utils";
import { mirrorMatrix, rotationMatrix, translationMatrix } from "../../transform";
import { vec2 } from "../../vector";
import { analyzeMesh } from "../analyze-mesh";
import { transformMesh } from "./transform-mesh";

describe("transformMesh", () => {
  it("déplace et tourne les positions et les normales, sans toucher z", () => {
    const moved = transformMesh(boxMesh(), translationMatrix(10, 5));
    expect(Array.from(moved.positions.slice(0, 3))).toEqual([10, 5, 1]);
    const turned = transformMesh(boxMesh(), rotationMatrix(Math.PI / 2));
    // Face x = 1 (normale +x) : après un quart de tour, normale +y.
    expect(turned.normals[6 * 4 * 0 + 2 * 12]).toBeCloseTo(0, 6);
    expect(turned.normals[2 * 12 + 1]).toBeCloseTo(1, 6);
    expect(analyzeMesh(turned).volume).toBeCloseTo(1, 5);
  });

  it("garde les normales sortantes après un miroir", () => {
    const mirrored = transformMesh(
      boxMesh(),
      mirrorMatrix({ point: vec2(0, 0), direction: vec2(0, 1) }),
    );
    const report = analyzeMesh(mirrored);
    expect(report.watertight).toBe(true);
    expect(report.volume).toBeCloseTo(1, 5);
  });
});
