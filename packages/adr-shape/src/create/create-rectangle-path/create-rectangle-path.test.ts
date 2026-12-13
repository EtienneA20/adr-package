import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { arcOriginDeviation, EAnchorKind, pathSegments } from "../../path";
import { sequentialIds } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { createRectanglePath } from "./create-rectangle-path";

describe("createRectanglePath", () => {
  it("crée quatre coins vifs dans le sens trigonométrique", () => {
    const path = createRectanglePath(vec2(1, 2), 10, 5, { createId: sequentialIds() });
    expect(path.anchors.map((anchor) => anchor.position)).toEqual([
      vec2(1, 2),
      vec2(11, 2),
      vec2(11, 7),
      vec2(1, 7),
    ]);
    expect(path.anchors.every((anchor) => anchor.kind === EAnchorKind.SHARP)).toBe(true);
  });

  it("arrondit les coins avec de vrais arcs reliés par des droites", () => {
    const path = createRectanglePath(vec2(0, 0), 100, 50, {
      cornerRadius: 3,
      createId: sequentialIds(),
    });
    expect(path.anchors).toHaveLength(8);
    const segments = pathSegments(path);
    const arcs = path.anchors.filter((anchor) => anchor.arc);
    expect(arcs).toHaveLength(4);
    const deviations = path.anchors.flatMap((anchor, index) =>
      anchor.arc ? [arcOriginDeviation(segments[index]!, anchor.arc)] : [],
    );
    expect(Math.max(...deviations)).toBeLessThan(1e-3);
    expect(path.anchors.every((anchor) => anchor.kind === EAnchorKind.SMOOTH)).toBe(true);
  });

  it("fusionne les extrémités quand le rayon vaut la moitié du petit côté", () => {
    const path = createRectanglePath(vec2(0, 0), 40, 20, {
      cornerRadius: 10,
      tolerance: 0.01,
      createId: sequentialIds(),
    });
    expect(path.anchors).toHaveLength(6);
    const positions = path.anchors.map((anchor) => anchor.position);
    positions.forEach((point, index) => {
      expect(vec2Distance(point, positions[(index + 1) % positions.length]!)).toBeGreaterThan(1);
    });
  });

  it("fusionne aussi la jonction de fermeture pour un carré au rayon maximal", () => {
    const path = createRectanglePath(vec2(0, 0), 20, 20, {
      cornerRadius: 10,
      tolerance: 0.01,
      createId: sequentialIds(),
    });
    expect(path.anchors).toHaveLength(4);
  });

  it.each([[{ cornerRadius: -1 }], [{ cornerRadius: 30 }], [{ cornerRadius: Number.NaN }]])(
    "refuse un rayon de coin invalide (%o)",
    (options) => {
      expect(() => createRectanglePath(vec2(0, 0), 100, 50, options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    },
  );

  it("refuse une dimension nulle ou une origine non finie", () => {
    expect(() => createRectanglePath(vec2(0, 0), 0, 5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => createRectanglePath(vec2(Number.NaN, 0), 1, 5)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
