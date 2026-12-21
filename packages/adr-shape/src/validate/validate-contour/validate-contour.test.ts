import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import type { IContour } from "../../path";
import { polygon, square, starPathArbitrary } from "../../test-utils";
import { vec2 } from "../../vector";
import { EIssueSeverity } from "../issue-severity";
import { EValidationIssueCode as C } from "../validation-issue-code";
import { validateContour } from "./validate-contour";

/**
 * Codes des problèmes d'un contour.
 *
 * @param contour - Contour.
 * @returns Les codes, dans l'ordre.
 */
function codes(contour: IContour): string[] {
  return validateContour(contour).map((issue) => issue.code);
}

const outer = square("o", vec2(0, 0), 10);

describe("validateContour", () => {
  it("accepte un contour valide avec un trou horaire", () => {
    expect(validateContour(createContour(outer, [square("h", vec2(2, 2), 3, true)]))).toEqual([]);
  });

  it("avertit d'un mauvais sens de parcours", () => {
    const issues = validateContour(
      createContour(square("o", vec2(0, 0), 10, true), [square("h", vec2(2, 2), 3)]),
    );
    expect(issues.map((issue) => [issue.code, issue.severity])).toEqual([
      [C.WRONG_ORIENTATION, EIssueSeverity.WARNING],
      [C.WRONG_ORIENTATION, EIssueSeverity.WARNING],
    ]);
    expect(issues[1]?.message).toBe("Le trou n° 1 devrait être parcouru dans le sens horaire.");
  });

  it("localise une auto-intersection", () => {
    const issues = validateContour(
      createContour(polygon("o", [vec2(0, 0), vec2(10, 10), vec2(10, 0), vec2(0, 6)])),
    );
    const crossing = issues.find((issue) => issue.code === C.SELF_INTERSECTION);
    expect(crossing?.point?.x).toBeCloseTo(3.75, 9);
    expect(crossing?.location).toEqual({ anchorId: "o0", t: 0 });
    expect(crossing?.message).toBe("L'extérieur se coupe lui-même.");
  });

  it("signale une fois chaque point où deux tracés se coupent", () => {
    const hole = polygon("h", [vec2(5, 5), vec2(15, 15), vec2(15, 5)]);
    const issues = validateContour(createContour(outer, [hole]));
    const crossings = issues.filter((issue) => issue.code === C.PATHS_INTERSECT);
    expect(crossings.map((issue) => issue.point)).toEqual([vec2(10, 10), vec2(10, 5)]);
    expect(crossings[0]?.message).toBe("L'extérieur et le trou n° 1 se coupent.");
    expect(codes(createContour(outer, [hole]))).not.toContain(C.HOLE_OUTSIDE);
  });

  it("signale un trou hors de l'extérieur et un trou dans un autre", () => {
    expect(codes(createContour(outer, [square("h", vec2(20, 20), 2, true)]))).toEqual([
      C.HOLE_OUTSIDE,
    ]);
    const big = square("h", vec2(1, 1), 8, true);
    const small = square("k", vec2(4, 4), 1, true);
    const issues = validateContour(createContour(outer, [big, small]));
    expect(issues.map((issue) => issue.code)).toEqual([C.NESTED_HOLE]);
    expect(issues[0]?.message).toBe("Le trou n° 2 est à l'intérieur du trou n° 1.");
  });

  it("arrête l'analyse géométrique sur une aire nulle", () => {
    expect(codes(createContour(polygon("o", [vec2(0, 0), vec2(5, 0), vec2(10, 0)])))).toEqual([
      C.ZERO_AREA,
    ]);
  });

  it("signale un tracé ouvert ou trop pauvre sans analyse géométrique", () => {
    const open = { ...outer, closed: false };
    expect(codes({ outer: open, holes: [] })).toEqual([C.OPEN_PATH]);
    expect(codes(createContour(polygon("o", [vec2(0, 0), vec2(5, 0)])))).toEqual([
      C.TOO_FEW_ANCHORS,
    ]);
    expect(codes({ outer: { anchors: [], closed: true }, holes: [] })).toEqual([C.TOO_FEW_ANCHORS]);
  });

  it("accepte un fuseau de deux ancres à poignées", () => {
    const lens = polygon("o", [vec2(0, 0), vec2(10, 0)]);
    const curved = {
      ...lens,
      anchors: lens.anchors.map((anchor, index) => ({
        ...anchor,
        handleIn: vec2(0, index === 0 ? 3 : -3),
        handleOut: vec2(0, index === 0 ? -3 : 3),
      })),
    };
    expect(codes(createContour(curved))).toEqual([]);
  });

  it("s'arrête après la structure sur une coordonnée non finie", () => {
    const broken = {
      ...outer,
      anchors: outer.anchors.map((a, i) => (i === 1 ? { ...a, handleOut: vec2(NaN, 0) } : a)),
    };
    const issues = validateContour({ outer: broken, holes: [] });
    expect(issues.map((issue) => issue.code)).toEqual([C.NON_FINITE_COORDINATE]);
    expect(issues[0]?.location).toEqual({ anchorId: "o1", t: 0 });
  });

  it("signale les identifiants en double sans bloquer la géométrie", () => {
    const hole = square("o", vec2(20, 20), 2, true);
    expect(codes({ outer, holes: [hole] })).toEqual([
      C.DUPLICATE_ANCHOR_ID,
      C.DUPLICATE_ANCHOR_ID,
      C.DUPLICATE_ANCHOR_ID,
      C.DUPLICATE_ANCHOR_ID,
      C.HOLE_OUTSIDE,
    ]);
  });

  it("avertit des segments trop courts selon l'option", () => {
    const path = polygon("o", [vec2(0, 0), vec2(10, 0), vec2(10, 0.005), vec2(0, 10)]);
    expect(codes(createContour(path))).toEqual([C.SHORT_SEGMENT]);
    expect(validateContour(createContour(path), { minSegmentLength: 0.001 })).toEqual([]);
  });

  it("avertit d'une origine d'arc incohérente", () => {
    const circle = createCirclePath(vec2(0, 0), 10);
    const moved = {
      ...circle,
      anchors: circle.anchors.map((a, i) =>
        i === 1 ? { ...a, position: vec2(a.position.x + 1, a.position.y) } : a,
      ),
    };
    const issues = validateContour(createContour(moved));
    expect(issues.map((issue) => issue.code)).toEqual([
      C.ARC_ORIGIN_MISMATCH,
      C.ARC_ORIGIN_MISMATCH,
    ]);
    expect(validateContour(createContour(circle))).toEqual([]);
  });

  it("vérifie les points nommés et les plages de bord", () => {
    const contour = createContour(outer, [square("h", vec2(2, 2), 3, true)]);
    const issues = validateContour(contour, {
      namedPoints: [
        { name: "ok", location: { anchorId: "o1", t: 0 } },
        { name: "perdu", location: { anchorId: "zz", t: 0 } },
      ],
      edgeRanges: [
        { name: "bord", start: { anchorId: "o0", t: 0 }, end: { anchorId: "o2", t: 0 } },
        { name: "à cheval", start: { anchorId: "o0", t: 0 }, end: { anchorId: "h1", t: 0 } },
        { name: "absente", start: { anchorId: "zz", t: 0 }, end: { anchorId: "o1", t: 0 } },
      ],
    });
    expect(issues.map((issue) => issue.message)).toEqual([
      "Le point « perdu » désigne l'ancre absente « zz ».",
      "La plage « à cheval » désigne une ancre absente ou s'étend sur deux tracés.",
      "La plage « absente » désigne une ancre absente ou s'étend sur deux tracés.",
    ]);
  });

  it("ne trouve aucun problème sur un tracé simple généré", async () => {
    await fc.assert(
      fc.property(starPathArbitrary({ curved: true }), (path) => {
        expect(validateContour(createContour(path))).toEqual([]);
      }),
      { numRuns: 60 },
    );
  });

  it("lève INVALID_ARGUMENT pour une tolérance non positive", () => {
    expect(() => validateContour(createContour(outer), { tolerance: 0 })).toThrow("tolerance");
  });
});
