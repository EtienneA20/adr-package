import { describe, expect, it } from "vitest";

import { createCirclePath, createContour, createRectanglePath } from "../../create";
import { sequentialIds } from "../../test-utils";
import { vec2 } from "../../vector";
import { findPathOfAnchor } from "./find-path-of-anchor";

const OUTER = createRectanglePath(vec2(0, 0), 100, 50, { createId: sequentialIds("o") });
const HOLE = createCirclePath(vec2(20, 20), 5, { createId: sequentialIds("h") });
const CONTOUR = createContour(OUTER, [HOLE]);

describe("findPathOfAnchor", () => {
  it("trouve le tracé extérieur ou le trou qui contient l'ancre", () => {
    expect(findPathOfAnchor(CONTOUR, "o2")).toBe(OUTER);
    expect(findPathOfAnchor(CONTOUR, "h1")).toBe(HOLE);
  });

  it("renvoie undefined pour une ancre absente", () => {
    expect(findPathOfAnchor(CONTOUR, "x")).toBeUndefined();
  });
});
