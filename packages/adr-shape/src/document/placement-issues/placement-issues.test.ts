import { describe, expect, it } from "vitest";

import { createContour } from "../../create";
import { square } from "../../test-utils";
import { vec2 } from "../../vector";
import { createPart } from "../create-part";
import { EPlacementKind } from "../placement-kind";
import { placementIssues } from "./placement-issues";

const contour = createContour(square("o", vec2(0, 0), 10));
const corner = [{ name: "coin", location: { anchorId: "o0", t: 0 } }];
const anchored = (targetPartId: string, targetPoint = "coin", point = "coin") => ({
  kind: EPlacementKind.ANCHORED,
  targetPartId,
  targetPoint,
  point,
  rotation: 0,
  mirrored: false,
});

describe("placementIssues", () => {
  it("ne signale rien pour des placements libres ou des ancrages valides", () => {
    const a = createPart(contour, { id: "a", namedPoints: corner });
    const b = createPart(contour, { id: "b", namedPoints: corner, placement: anchored("a") });
    expect(placementIssues([b, a])).toEqual([]);
  });

  it("signale une cible absente, un cycle et des points nommés absents", () => {
    const a = createPart(contour, { id: "a", namedPoints: corner, placement: anchored("b") });
    const b = createPart(contour, { id: "b", namedPoints: corner, placement: anchored("a") });
    const c = createPart(contour, { id: "c", placement: anchored("x") });
    const d = createPart(contour, { id: "d", placement: anchored("a", "y", "z") });
    // e suit le cycle a ↔ b sans en faire partie.
    const e = createPart(contour, { id: "e", namedPoints: corner, placement: anchored("a") });
    expect(placementIssues([a, b, c, d, e]).map(({ partId, code }) => [partId, code])).toEqual([
      ["a", "invalid-placement"],
      ["b", "invalid-placement"],
      ["c", "invalid-placement"],
      ["d", "unknown-named-point"],
      ["d", "unknown-named-point"],
    ]);
  });

  it("ne signale que les pièces du cycle, pas celles qui y mènent", () => {
    const part = (id: string, target: string) => ({
      ...createPart(contour, { id, namedPoints: corner }),
      placement: anchored(target),
    });
    const issues = placementIssues([part("avant", "a"), part("a", "b"), part("b", "a")]);
    expect(issues.map(({ partId }) => partId)).toEqual(["a", "b"]);
  });
});
