import { Vector3 } from "three";
import { describe, expect, it } from "vitest";

import { boxMesh } from "../../test-utils";
import { multiplyMatrices, rotationMatrix, translationMatrix } from "../../transform";
import { placementMatrix } from "./placement-matrix";

describe("placementMatrix", () => {
  it("applique le placement 2D, z inchangé ou décalé", () => {
    const matrix = multiplyMatrices(translationMatrix(10, 5), rotationMatrix(Math.PI / 2));
    const partMesh = { partId: "a", mesh: boxMesh(), matrix };
    const point = new Vector3(1, 0, 2).applyMatrix4(placementMatrix(partMesh));
    expect(point.x).toBeCloseTo(10, 12);
    expect(point.y).toBeCloseTo(6, 12);
    expect(point.z).toBe(2);
    expect(new Vector3(0, 0, 2).applyMatrix4(placementMatrix(partMesh, 3)).z).toBe(5);
  });
});
