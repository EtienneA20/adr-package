import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { vec2, vec2Distance } from "../../vector";
import { createSnapIndex, type ISnapIndex } from "../snap-index";
import { ESnapKind } from "../snap-kind";
import type { ISnapTarget } from "../snap-target";
import { snapPoint } from "./snap-point";

const GRID = { spacing: 10, subdivisions: 10 };

/** Index fait de cibles données. */
function indexOf(...targets: ISnapTarget[]): ISnapIndex {
  return { targets, grid: GRID };
}

const anchor = (x: number, y: number, anchorId = "a"): ISnapTarget => ({
  kind: ESnapKind.ANCHOR,
  position: vec2(x, y),
  partId: "p",
  anchorId,
});

describe("snapPoint", () => {
  it("aimante sur l'ancre la plus proche dans le rayon, avec un repère sur le point", () => {
    const index = indexOf(anchor(0, 0, "loin"), anchor(10, 0, "près"), anchor(10.4, 0, "autre"));
    const result = snapPoint(vec2(10.1, 0.1), index, { radius: 1 });
    expect(result.point).toEqual(vec2(10, 0));
    expect(result.kinds).toEqual([ESnapKind.ANCHOR]);
    expect(result.targets.map((target) => target.anchorId)).toEqual(["près"]);
    expect(result.guides).toEqual([{ kind: ESnapKind.ANCHOR, from: vec2(10, 0), to: vec2(10, 0) }]);
  });

  it("suit l'ordre de priorité entre cibles ponctuelles", () => {
    const midpoint: ISnapTarget = { kind: ESnapKind.MIDPOINT, position: vec2(1, 0), partId: "p" };
    const index = indexOf(anchor(0, 0), midpoint);
    expect(snapPoint(vec2(0.4, 0), index, { radius: 2 }).point).toEqual(vec2(0, 0));
    const reversed = snapPoint(vec2(0.4, 0), index, {
      radius: 2,
      kinds: [ESnapKind.MIDPOINT, ESnapKind.ANCHOR],
    });
    expect(reversed.point).toEqual(vec2(1, 0));
  });

  it("aimante sur les points nommés et les milieux du document", () => {
    const index = createSnapIndex(twoPartDocument());
    // « milieu » coïncide avec l'ancre p3 de la pièce b, qui l'emporterait.
    const named = snapPoint(vec2(30.2, 5.3), index, {
      radius: 0.5,
      kinds: [ESnapKind.NAMED_POINT],
    });
    expect(named.kinds).toEqual([ESnapKind.NAMED_POINT]);
    expect(named.targets[0]?.name).toBe("milieu");
    expect(snapPoint(vec2(25.1, 0.2), index, { radius: 0.5 }).kinds).toEqual([ESnapKind.MIDPOINT]);
  });

  it("rend le point inchangé quand rien n'est à portée", () => {
    const result = snapPoint(vec2(3.45, 7.55), indexOf(anchor(0, 0)), { radius: 0.01 });
    expect(result).toEqual({ point: vec2(3.45, 7.55), kinds: [], targets: [], guides: [] });
  });

  it("aligne un axe sur une ancre et trace la ligne d'alignement", () => {
    const index = indexOf(anchor(5, 50));
    const result = snapPoint(vec2(5.2, 3.37), index, { radius: 0.3, kinds: [ESnapKind.ALIGNMENT] });
    expect(result.point).toEqual(vec2(5, 3.37));
    expect(result.kinds).toEqual([ESnapKind.ALIGNMENT]);
    expect(result.guides).toEqual([
      { kind: ESnapKind.ALIGNMENT, from: vec2(5, 50), to: vec2(5, 3.37) },
    ]);
  });

  it("aligne les deux axes sur deux points différents", () => {
    const index = indexOf(anchor(5, 50, "x"), anchor(40, 3, "y"), {
      kind: ESnapKind.MIDPOINT,
      position: vec2(5.1, 3.1),
      partId: "p",
    });
    const result = snapPoint(vec2(5.2, 3.2), index, { radius: 0.3, kinds: [ESnapKind.ALIGNMENT] });
    expect(result.point).toEqual(vec2(5, 3));
    expect(result.targets.map((target) => target.anchorId)).toEqual(["x", "y"]);
    expect(result.guides).toHaveLength(2);
  });

  it("pose sur la grille chaque axe à portée", () => {
    const result = snapPoint(vec2(3.3, 7.8), indexOf(), { radius: 0.25 });
    expect(result.point.x).toBe(3.3);
    expect(result.point.y).toBeCloseTo(8, 12);
    expect(result.kinds).toEqual([ESnapKind.GRID]);
    expect(result.guides).toEqual([]);
  });

  it("utilise la grille des options à la place de celle du document", () => {
    const result = snapPoint(vec2(4.6, 0), indexOf(), {
      radius: 0.5,
      grid: { spacing: 5, subdivisions: 1 },
    });
    expect(result.point).toEqual(vec2(5, 0));
  });

  it("combine un alignement et la grille sur des axes différents", () => {
    const result = snapPoint(vec2(5.2, 3.9), indexOf(anchor(5, 50)), { radius: 0.3 });
    expect(result.point.x).toBe(5);
    expect(result.point.y).toBeCloseTo(4, 12);
    expect(result.kinds).toEqual([ESnapKind.ALIGNMENT, ESnapKind.GRID]);
  });

  it("n'aligne que les axes que la grille, prioritaire, n'a pas pris", () => {
    // x : grille à 0,2 mm (l'alignement sur 5,1 est ignoré) ; y : hors grille, aligné sur 49,65.
    const result = snapPoint(vec2(5.2, 49.6), indexOf(anchor(5.1, 49.65)), {
      radius: 0.3,
      kinds: [ESnapKind.GRID, ESnapKind.ALIGNMENT],
    });
    expect(result.point.x).toBeCloseTo(5, 12);
    expect(result.point.y).toBe(49.65);
    expect(result.kinds).toEqual([ESnapKind.GRID, ESnapKind.ALIGNMENT]);
    expect(result.guides).toEqual([
      { kind: ESnapKind.ALIGNMENT, from: vec2(5.1, 49.65), to: result.point },
    ]);
  });

  it("projette sur la direction permise la plus proche depuis l'origine du geste", () => {
    const result = snapPoint(vec2(10, 0.5), indexOf(), {
      radius: 1,
      kinds: [ESnapKind.ANGLE],
      origin: vec2(0, 0),
    });
    expect(result.point.x).toBeCloseTo(10, 12);
    expect(result.point.y).toBeCloseTo(0, 12);
    expect(result.guides).toEqual([{ kind: ESnapKind.ANGLE, from: vec2(0, 0), to: result.point }]);
    const diagonal = snapPoint(vec2(10, 9), indexOf(), {
      radius: 1,
      kinds: [ESnapKind.ANGLE],
      origin: vec2(0, 0),
      angleStep: Math.PI / 4,
    });
    expect(diagonal.point.x).toBeCloseTo(9.5, 12);
    expect(diagonal.point.y).toBeCloseTo(9.5, 12);
  });

  it("ignore l'angle sans origine, hors de portée, ou si un axe est déjà pris", () => {
    const kinds = [ESnapKind.ALIGNMENT, ESnapKind.ANGLE];
    expect(snapPoint(vec2(10, 0.5), indexOf(), { radius: 1, kinds }).kinds).toEqual([]);
    // 7,4° : la direction 0° la plus proche est à 1,3 mm.
    const far = snapPoint(vec2(10, 1.3), indexOf(), { radius: 1, kinds, origin: vec2(0, 0) });
    expect(far.kinds).toEqual([]);
    const aligned = snapPoint(vec2(10, 0.5), indexOf(anchor(10.2, 40)), {
      radius: 1,
      kinds,
      origin: vec2(0, 0),
    });
    expect(aligned.point).toEqual(vec2(10.2, 0.5));
    expect(aligned.kinds).toEqual([ESnapKind.ALIGNMENT]);
  });

  it("ne déplace jamais un point de plus que le rayon par axe", async () => {
    const coordinate = fc.double({ min: -50, max: 50, noNaN: true });
    await fc.assert(
      fc.property(
        fc.array(fc.tuple(coordinate, coordinate), { maxLength: 20 }),
        fc.tuple(coordinate, coordinate),
        fc.double({ min: 0, max: 3, noNaN: true }),
        (points, [x, y], radius) => {
          const index = indexOf(...points.map(([px, py], i) => anchor(px, py, String(i))));
          const result = snapPoint(vec2(x, y), index, { radius, origin: vec2(0, 0) });
          expect(vec2Distance(result.point, vec2(x, y))).toBeLessThanOrEqual(
            radius * Math.SQRT2 + 1e-9,
          );
        },
      ),
    );
  });

  it("lève INVALID_ARGUMENT pour un rayon ou un pas d'angle invalide", () => {
    for (const options of [{ radius: -1 }, { radius: Number.NaN }, { radius: 1, angleStep: 0 }]) {
      expect(() => snapPoint(vec2(0, 0), indexOf(), options)).toThrow(
        expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
      );
    }
  });
});
