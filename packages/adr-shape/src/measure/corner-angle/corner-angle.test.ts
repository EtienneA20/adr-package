import { describe, expect, it } from "vitest";

import { createCirclePath, createPolylinePath, createRectanglePath } from "../../create";
import { EShapeErrorCode } from "../../errors";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { cornerAngle } from "./corner-angle";

describe("cornerAngle", () => {
  it("vaut π / 2 aux coins d'un rectangle, fermeture comprise", () => {
    const rectangle = createRectanglePath(vec2(0, 0), 10, 5, { createId: sequentialIds() });
    expect(cornerAngle(rectangle, "a0")).toBeCloseTo(Math.PI / 2, 12);
    expect(cornerAngle(rectangle, "a2")).toBeCloseTo(Math.PI / 2, 12);
  });

  it("vaut 0 à une ancre lisse", () => {
    const circle = createCirclePath(vec2(0, 0), 10, { createId: sequentialIds() });
    expect(cornerAngle(circle, "a1")).toBeCloseTo(0, 9);
  });

  it("vaut π pour un demi-tour", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(5, 0)], {
      closed: false,
      createId: sequentialIds(),
    });
    expect(cornerAngle(path, "a1")).toBeCloseTo(Math.PI, 12);
  });

  it("lève INVALID_ARGUMENT aux extrémités d'un tracé ouvert", () => {
    const path = createPolylinePath([vec2(0, 0), vec2(10, 0), vec2(10, 5)], {
      closed: false,
      createId: sequentialIds(),
    });
    for (const id of ["a0", "a2"]) {
      expect(() => cornerAngle(path, id)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente", () => {
    expect(() => cornerAngle(createRectanglePath(vec2(0, 0), 1, 1), "zz")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }),
    );
  });
});
