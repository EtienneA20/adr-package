import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { applyToPoint } from "../../transform";
import { vec2, vec2Distance } from "../../vector";
import { createReferenceImage } from "../create-reference-image";
import { referenceMatrix } from "../reference-matrix";
import { calibrateReference } from "./calibrate-reference";

const photo = createReferenceImage(
  "photo.jpg",
  { width: 4000, height: 3000 },
  {
    id: "p",
    position: vec2(-50, 30),
    rotation: 0.4,
  },
);

describe("calibrateReference", () => {
  it("règle l'échelle sur la distance réelle en gardant le premier point en place", () => {
    const a = vec2(120, 840);
    const b = vec2(3720, 860);
    const calibrated = calibrateReference(photo, a, b, 300);
    const matrix = referenceMatrix(calibrated);
    expect(vec2Distance(applyToPoint(matrix, a), applyToPoint(matrix, b))).toBeCloseTo(300, 9);
    const before = applyToPoint(referenceMatrix(photo), a);
    expect(vec2Distance(applyToPoint(matrix, a), before)).toBeLessThan(1e-9);
    expect(calibrated.rotation).toBe(photo.rotation);
  });

  it("lève INVALID_ARGUMENT pour des points confondus ou une distance non positive", () => {
    expect(() => calibrateReference(photo, vec2(1, 2), vec2(1, 2), 10)).toThrow(
      expect.objectContaining({
        code: EShapeErrorCode.INVALID_ARGUMENT,
        message: "« b » doit être distinct de a (reçu : (1, 2)).",
      }),
    );
    expect(() => calibrateReference(photo, vec2(0, 0), vec2(1, 0), 0)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
