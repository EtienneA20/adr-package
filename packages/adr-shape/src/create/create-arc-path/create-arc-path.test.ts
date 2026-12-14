import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { arcOriginDeviation, EAnchorKind, pathSegments } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { createArcPath, createCirclePath } from "./create-arc-path";

describe("createArcPath", () => {
  it("crée un arc ouvert dont les extrémités sont sur le cercle", () => {
    const path = createArcPath(
      { center: vec2(0, 0), radius: 20, startAngle: 0, sweepAngle: Math.PI },
      { createId: sequentialIds() },
    );
    expect(path.closed).toBe(false);
    expect(path.anchors[0]!.position).toEqual(vec2(20, 0));
    expect(vec2Distance(path.anchors.at(-1)!.position, vec2(-20, 0))).toBeLessThan(1e-9);
    expect(path.anchors[0]!.kind).toBe(EAnchorKind.CORNER);
  });

  it("refuse un balayage nul", () => {
    expect(() =>
      createArcPath({ center: vec2(0, 0), radius: 1, startAngle: 0, sweepAngle: 0 }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }));
  });
});

describe("createCirclePath", () => {
  it("crée un cercle fermé de quatre ancres symétriques par défaut (petit rayon)", () => {
    const path = createCirclePath(vec2(5, 5), 3, { createId: sequentialIds() });
    expect(path.closed).toBe(true);
    expect(path.anchors.map((anchor) => anchor.id)).toEqual(["a0", "a1", "a2", "a3"]);
    expect(path.anchors.every((anchor) => anchor.kind === EAnchorKind.SYMMETRIC)).toBe(true);
  });

  it("porte sur chaque segment une origine d'arc fidèle à la tolérance", () => {
    const tolerance = 1e-4;
    const path = createCirclePath(vec2(0, 0), 500, { tolerance, createId: sequentialIds() });
    pathSegments(path).forEach((segment, index) => {
      expect(arcOriginDeviation(segment, path.anchors[index]!.arc!)).toBeLessThanOrEqual(
        tolerance * 1.01,
      );
    });
    expect(path.anchors.length).toBeGreaterThan(4);
  });

  it("refuse un rayon négatif", () => {
    expect(() => createCirclePath(vec2(0, 0), -1)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
