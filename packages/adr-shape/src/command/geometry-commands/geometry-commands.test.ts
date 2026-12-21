import { describe, expect, it } from "vitest";

import { createCirclePath, createContour } from "../../create";
import {
  createDocument,
  createPart,
  EDimensionDrive,
  EDimensionKind,
  findPart,
  type IShapeDocument,
} from "../../document";
import { EHandleSide } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind } from "../../path";
import { square, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { applyCommand } from "../apply-command";
import { EShapeCommandType } from "../command-type";

/** Ancre de la pièce `a`, cherchée dans l'extérieur puis les trous. */
const anchorOf = (document: IShapeDocument, id: string) =>
  [findPart(document, "a").contour.outer, ...findPart(document, "a").contour.holes]
    .flatMap((path) => path.anchors)
    .find((anchor) => anchor.id === id);

/**
 * Renomme une ancre du contour extérieur de la pièce « a ».
 *
 * @param source - Document.
 * @param from - Ancien identifiant.
 * @param to - Nouvel identifiant.
 * @returns Le document, sans repères.
 */
function renameAnchor(source: IShapeDocument, from: string, to: string): IShapeDocument {
  return {
    ...source,
    parts: source.parts.map((part) => ({
      ...part,
      contour: {
        ...part.contour,
        outer: {
          ...part.contour.outer,
          anchors: part.contour.outer.anchors.map((anchor) =>
            anchor.id === from ? { ...anchor, id: to } : anchor,
          ),
        },
      },
    })),
  };
}

describe("commandes de géométrie", () => {
  const document = twoPartDocument();

  it("remplace le contour, l'inverse rétablit le précédent", () => {
    const contour = createContour(square("o", vec2(0, 0), 12));
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_CONTOUR,
      partId: "a",
      contour,
    });
    expect(findPart(next, "a").contour).toEqual(contour);
    expect(inverse).toEqual({
      type: EShapeCommandType.SET_CONTOUR,
      partId: "a",
      contour: findPart(document, "a").contour,
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse un contour aux identifiants d'ancres répétés (DUPLICATE_ID)", () => {
    const outer = square("o", vec2(0, 0), 12);
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.SET_CONTOUR,
        partId: "a",
        contour: { outer, holes: [outer] },
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }));
  });

  it("déplace une ancre, du contour extérieur ou d'un trou", () => {
    const moved = applyCommand(document, {
      type: EShapeCommandType.MOVE_ANCHOR,
      partId: "a",
      anchorId: "h1",
      position: vec2(7, 7),
    });
    expect(anchorOf(moved.document, "h1")?.position).toEqual(vec2(7, 7));
    expect(findPart(moved.document, "a").contour.outer).toBe(findPart(document, "a").contour.outer);
    expect(moved.inverse.type).toBe(EShapeCommandType.SET_CONTOUR);
    expect(applyCommand(moved.document, moved.inverse).document).toEqual(document);
  });

  it("modifie une poignée, l'inverse la rétablit", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_HANDLE,
      partId: "a",
      anchorId: "o1",
      side: EHandleSide.OUT,
      handle: vec2(0, 2),
    });
    expect(anchorOf(next, "o1")?.handleOut).toEqual(vec2(0, 2));
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("change le type d'une ancre, l'inverse le rétablit", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_KIND,
      partId: "a",
      anchorId: "o2",
      kind: EAnchorKind.SMOOTH,
    });
    expect(anchorOf(next, "o2")?.kind).toBe(EAnchorKind.SMOOTH);
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("lève ANCHOR_NOT_FOUND pour une ancre absente de la pièce", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.MOVE_ANCHOR,
        partId: "a",
        anchorId: "p0",
        position: vec2(0, 0),
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.ANCHOR_NOT_FOUND }));
  });

  it("lève PART_NOT_FOUND pour une pièce absente", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.SET_ANCHOR_KIND,
        partId: "z",
        anchorId: "o0",
        kind: EAnchorKind.SMOOTH,
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
  });

  it("insère une ancre à l'identifiant donné et reporte les repères du segment coupé", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.INSERT_ANCHOR,
      partId: "a",
      location: { anchorId: "o1", t: 0.5 },
      anchorId: "n",
    });
    const part = findPart(next, "a");
    expect(part.contour.outer.anchors.map(({ id }) => id)).toEqual(["o0", "o1", "n", "o2", "o3"]);
    expect(anchorOf(next, "n")?.position).toEqual(vec2(10, 5));
    expect(part.namedPoints.map(({ location }) => location)).toEqual([
      { anchorId: "o0", t: 0 },
      { anchorId: "o1", t: 0 },
      { anchorId: "n", t: 0 },
    ]);
    expect(part.edgeRanges).toEqual(findPart(document, "a").edgeRanges);
    expect(inverse).toEqual({
      type: EShapeCommandType.RESTORE_PART,
      part: findPart(document, "a"),
    });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("insère une ancre dans un trou sans toucher aux repères de l'extérieur", () => {
    const { document: next } = applyCommand(document, {
      type: EShapeCommandType.INSERT_ANCHOR,
      partId: "a",
      location: { anchorId: "h0", t: 0.5 },
      anchorId: "k",
    });
    const part = findPart(next, "a");
    expect(part.contour.holes[0]?.anchors).toHaveLength(5);
    expect(part.namedPoints).toEqual(findPart(document, "a").namedPoints);
  });

  it("refuse une ancre insérée dont l'identifiant existe déjà (DUPLICATE_ID)", () => {
    expect(() =>
      applyCommand(document, {
        type: EShapeCommandType.INSERT_ANCHOR,
        partId: "a",
        location: { anchorId: "o1", t: 0.5 },
        anchorId: "h0",
      }),
    ).toThrow(expect.objectContaining({ code: EShapeErrorCode.DUPLICATE_ID }));
  });

  it("retire une ancre et projette les repères des segments fusionnés", () => {
    const { document: next, inverse } = applyCommand(document, {
      type: EShapeCommandType.REMOVE_ANCHOR,
      partId: "a",
      anchorId: "o2",
    });
    const part = findPart(next, "a");
    expect(part.contour.outer.anchors.map(({ id }) => id)).toEqual(["o0", "o1", "o3"]);
    // (10, 5) et (5, 10) se projettent sur la cubique fusionnée qui part de o1, dans l'ordre.
    const middle = part.namedPoints[2]!.location;
    const end = part.edgeRanges[0]!.end;
    expect([middle.anchorId, end.anchorId]).toEqual(["o1", "o1"]);
    expect(0 < middle.t && middle.t < end.t && end.t < 1).toBe(true);
    expect(part.edgeRanges[0]?.start).toEqual({ anchorId: "o0", t: 0.25 });
    expect(applyCommand(next, inverse).document).toEqual(document);
  });

  it("refuse de retirer une ancre d'un contour de trois ancres (INVALID_PATH)", () => {
    const remove = (current: IShapeDocument, anchorId: string) =>
      applyCommand(current, {
        type: EShapeCommandType.REMOVE_ANCHOR,
        partId: "a",
        anchorId,
      }).document;
    const reduced = remove(document, "h0");
    expect(() => remove(reduced, "h2")).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_PATH }),
    );
  });

  it("reporte les cotes posées sur le segment coupé ; l'inverse les rétablit avec la pièce", () => {
    const distance = {
      id: "d",
      kind: EDimensionKind.DISTANCE,
      from: { partId: "a", location: { anchorId: "o0", t: 0 } },
      to: { partId: "a", location: { anchorId: "o1", t: 0.5 } },
      offset: 2,
      drive: EDimensionDrive.NONE,
    } as const;
    const dimensioned = { ...document, dimensions: [distance] };
    const { document: next, inverse } = applyCommand(dimensioned, {
      type: EShapeCommandType.INSERT_ANCHOR,
      partId: "a",
      location: { anchorId: "o1", t: 0.5 },
      anchorId: "n",
    });
    expect(next.dimensions).toEqual([
      { ...distance, to: { partId: "a", location: { anchorId: "n", t: 0 } } },
    ]);
    expect(inverse).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [
        { type: EShapeCommandType.RESTORE_PART, part: findPart(document, "a") },
        { type: EShapeCommandType.SET_DIMENSION, dimension: distance },
      ],
    });
    expect(applyCommand(next, inverse).document).toEqual(dimensioned);
  });

  it("verrouille une ancre, puis le déverrouillage rend le document d'origine", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "a",
      anchorId: "h1",
      locked: true,
    });
    expect(anchorOf(locked.document, "h1")?.locked).toBe(true);
    expect(locked.inverse).toEqual({
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "a",
      anchorId: "h1",
      locked: false,
    });
    const unlocked = applyCommand(locked.document, locked.inverse).document;
    expect(unlocked).toEqual(document);
    expect(anchorOf(unlocked, "h1")).not.toHaveProperty("locked");
  });

  it("garde l'origine d'arc d'une ancre verrouillée", () => {
    const circle = createDocument({
      parts: [createPart(createContour(createCirclePath(vec2(0, 0), 5)), { id: "c" })],
    });
    const [first] = findPart(circle, "c").contour.outer.anchors;
    const locked = applyCommand(circle, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "c",
      anchorId: first?.id ?? "",
      locked: true,
    }).document;
    const [lockedFirst] = findPart(locked, "c").contour.outer.anchors;
    expect(lockedFirst).toEqual({ ...first, locked: true });
    expect(lockedFirst?.arc).toBeDefined();
  });

  it("garde le verrou d'une ancre déplacée par une autre commande", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "a",
      anchorId: "o1",
      locked: true,
    }).document;
    const moved = applyCommand(locked, {
      type: EShapeCommandType.MOVE_ANCHOR,
      partId: "a",
      anchorId: "o1",
      position: vec2(12, 0),
    }).document;
    expect(anchorOf(moved, "o1")).toMatchObject({ position: vec2(12, 0), locked: true });
  });

  it.each([
    { type: EShapeCommandType.FILLET_CORNER, partId: "a", anchorId: "o1", radius: 2 } as const,
    { type: EShapeCommandType.CHAMFER_CORNER, partId: "a", anchorId: "o1", distance: 2 } as const,
  ])("$type : repères reportés, identifiants stables et libres, inverse exact", (corner) => {
    const { document: next, inverse } = applyCommand(document, corner);
    const part = findPart(next, "a");
    const ids = part.contour.outer.anchors.map(({ id }) => id);
    expect(ids).toEqual(["o0", expect.stringMatching(/^o1-\d$/), expect.any(String), "o2", "o3"]);
    expect(applyCommand(document, corner).document).toEqual(next);
    expect(part.namedPoints.every(({ location }) => ids.includes(location.anchorId))).toBe(true);
    expect(applyCommand(next, inverse).document).toEqual(document);
    const renamed = renameAnchor(document, "o3", "o1-1");
    const again = findPart(applyCommand(renamed, corner).document, "a").contour.outer;
    expect(new Set(again.anchors.map(({ id }) => id)).size).toBe(5);
  });
});
