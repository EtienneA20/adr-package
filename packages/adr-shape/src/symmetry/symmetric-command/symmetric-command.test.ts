import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType, type ShapeCommand } from "../../command";
import { createAnchor, createContour, createPath } from "../../create";
import { createDocument, createPart, findPart, type IShapeDocument } from "../../document";
import { EHandleSide, mirrorComplete } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { EAnchorKind, type IAnchor } from "../../path";
import { sequentialIds } from "../../test-utils";
import { applyToPoint, applyToVector, mirrorMatrix } from "../../transform";
import { vec2, vec2Distance } from "../../vector";
import { mirrorPartner } from "../mirror-partner";
import type { ISymmetryAxis } from "../symmetry-axis";
import { symmetricCommand } from "./symmetric-command";

const AXIS = { point: vec2(0, 0), direction: vec2(0, 1) };
const SYMMETRY: ISymmetryAxis = { partId: "s", axis: AXIS };
const MIRROR = mirrorMatrix(AXIS);

/**
 * Document d'une pièce symétrique : h0 (lisse, sur l'axe), h1 / m0 (lisses), h2 (coin, sur
 * l'axe), et une seconde pièce.
 *
 * @returns Le document.
 */
function symmetricDocument(): IShapeDocument {
  const half = createPath(
    [
      createAnchor(vec2(0, 0), {
        id: "h0",
        kind: EAnchorKind.SMOOTH,
        handleIn: vec2(-4, 0),
        handleOut: vec2(4, 0),
      }),
      createAnchor(vec2(10, 5), {
        id: "h1",
        kind: EAnchorKind.SMOOTH,
        handleIn: vec2(0, -3),
        handleOut: vec2(0, 3),
      }),
      createAnchor(vec2(0, 20), { id: "h2", kind: EAnchorKind.CORNER, handleIn: vec2(3, 1) }),
    ],
    false,
  );
  const outer = mirrorComplete(half, AXIS, { createId: sequentialIds("m") });
  const other = createPart(createContour(createPath(half.anchors, true)), { id: "autre" });
  return createDocument({ parts: [createPart(createContour(outer), { id: "s" }), other] });
}

const document = symmetricDocument();

/**
 * Ancres de la pièce symétrique.
 *
 * @param target - Document.
 * @returns Les ancres par identifiant.
 */
function anchorsOf(target: IShapeDocument): Map<string, IAnchor> {
  const anchors = findPart(target, "s").contour.outer.anchors;
  return new Map(anchors.map((anchor) => [anchor.id, anchor]));
}

/**
 * Écarts à la symétrie : ancres sans partenaire, partenaire mal placée ou poignées non
 * symétriques (sens de parcours inversé).
 *
 * @param target - Document.
 * @returns Les identifiants des ancres en défaut (vide si la pièce est symétrique).
 */
function symmetryDefects(target: IShapeDocument): string[] {
  const { contour } = findPart(target, "s");
  const anchors = anchorsOf(target);
  return [...anchors.values()].flatMap((anchor) => {
    const partner = anchors.get(mirrorPartner(contour, anchor.id, AXIS) ?? "");
    const symmetric =
      partner !== undefined &&
      vec2Distance(partner.position, applyToPoint(MIRROR, anchor.position)) < 1e-9 &&
      vec2Distance(partner.handleIn, applyToVector(MIRROR, anchor.handleOut)) < 1e-9;
    return symmetric ? [] : [anchor.id];
  });
}

const move = (anchorId: string, x: number, y: number): ShapeCommand => ({
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: "s",
  anchorId,
  position: vec2(x, y),
});

describe("symmetricCommand", () => {
  it("part d'un document symétrique", () => {
    expect(symmetryDefects(document)).toEqual([]);
  });

  it("déplace la partenaire en miroir, en une seule commande", () => {
    const command = symmetricCommand(document, move("h1", 12, 6), SYMMETRY);
    expect(command).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [move("h1", 12, 6), move("m0", -12, 6)],
    });
    expect(symmetryDefects(applyCommand(document, command).document)).toEqual([]);
  });

  it("garde sur l'axe une ancre qui y est posée", () => {
    expect(symmetricCommand(document, move("h0", 3, -2), SYMMETRY)).toEqual(move("h0", 0, -2));
  });

  it("reporte une poignée sur la poignée opposée de la partenaire", () => {
    const command: ShapeCommand = {
      type: EShapeCommandType.SET_HANDLE,
      partId: "s",
      anchorId: "h1",
      side: EHandleSide.OUT,
      handle: vec2(2, 4),
    };
    expect(
      symmetryDefects(
        applyCommand(document, symmetricCommand(document, command, SYMMETRY)).document,
      ),
    ).toEqual([]);
  });

  it("garde perpendiculaire à l'axe la tangente d'une ancre lisse posée sur l'axe", () => {
    const command: ShapeCommand = {
      type: EShapeCommandType.SET_HANDLE,
      partId: "s",
      anchorId: "h0",
      side: EHandleSide.OUT,
      handle: vec2(5, 2),
    };
    const next = applyCommand(document, symmetricCommand(document, command, SYMMETRY)).document;
    const h0 = anchorsOf(next).get("h0");
    expect([h0?.handleOut.x, h0?.handleOut.y, h0?.handleIn.x, h0?.handleIn.y]).toEqual([
      5,
      expect.closeTo(0, 12),
      -5,
      expect.closeTo(0, 12),
    ]);
    expect(symmetryDefects(next)).toEqual([]);
  });

  it("rend symétriques les poignées d'un coin posé sur l'axe", () => {
    const command: ShapeCommand = {
      type: EShapeCommandType.SET_HANDLE,
      partId: "s",
      anchorId: "h2",
      side: EHandleSide.IN,
      handle: vec2(2, -1),
    };
    const next = applyCommand(document, symmetricCommand(document, command, SYMMETRY)).document;
    expect(anchorsOf(next).get("h2")).toMatchObject({
      handleIn: vec2(2, -1),
      handleOut: vec2(-2, -1),
    });
  });

  it("répète le type et la suppression d'une ancre sur sa partenaire, pas sur l'axe", () => {
    const kind: ShapeCommand = {
      type: EShapeCommandType.SET_ANCHOR_KIND,
      partId: "s",
      anchorId: "h1",
      kind: EAnchorKind.CORNER,
    };
    expect(symmetricCommand(document, kind, SYMMETRY)).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [kind, { ...kind, anchorId: "m0" }],
    });
    const onAxis = { ...kind, anchorId: "h2" };
    expect(symmetricCommand(document, onAxis, SYMMETRY)).toBe(onAxis);
    const remove: ShapeCommand = {
      type: EShapeCommandType.REMOVE_ANCHOR,
      partId: "s",
      anchorId: "m0",
    };
    expect(symmetricCommand(document, remove, SYMMETRY)).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [remove, { ...remove, anchorId: "h1" }],
    });
  });

  it("fait l'emporter la première commande d'une paire dans un lot", () => {
    const batch: ShapeCommand = {
      type: EShapeCommandType.BATCH,
      commands: [
        move("h1", 12, 6),
        { type: EShapeCommandType.BATCH, commands: [move("m0", 0, 9)] },
      ],
    };
    expect(symmetricCommand(document, batch, SYMMETRY)).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [move("h1", 12, 6), move("m0", -12, 6)],
    });
  });

  it("laisse seule une ancre dont la partenaire est verrouillée ou absente", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "s",
      anchorId: "m0",
      locked: true,
    }).document;
    expect(symmetricCommand(locked, move("h1", 12, 6), SYMMETRY)).toEqual(move("h1", 12, 6));
    const broken = applyCommand(document, move("m0", -30, 6)).document;
    expect(symmetricCommand(broken, move("h1", 12, 6), SYMMETRY)).toEqual(move("h1", 12, 6));
    const handle: ShapeCommand = {
      type: EShapeCommandType.SET_HANDLE,
      partId: "s",
      anchorId: "h1",
      side: EHandleSide.IN,
      handle: vec2(1, 1),
    };
    expect(symmetricCommand(broken, handle, SYMMETRY)).toBe(handle);
  });

  it("rend la commande telle quelle hors de la pièce symétrique", () => {
    const elsewhere: ShapeCommand = {
      type: EShapeCommandType.MOVE_ANCHOR,
      partId: "autre",
      anchorId: "h1",
      position: vec2(1, 1),
    };
    expect(symmetricCommand(document, elsewhere, SYMMETRY)).toBe(elsewhere);
    const rename: ShapeCommand = { type: EShapeCommandType.RENAME_PART, partId: "s", name: "x" };
    expect(symmetricCommand(document, rename, SYMMETRY)).toBe(rename);
    const absent = move("h1", 1, 1);
    expect(symmetricCommand(document, absent, { ...SYMMETRY, partId: "x" })).toBe(absent);
    const unknown = move("zz", 1, 1);
    expect(
      symmetricCommand(
        document,
        { type: EShapeCommandType.BATCH, commands: [unknown, rename] },
        SYMMETRY,
      ),
    ).toEqual({ type: EShapeCommandType.BATCH, commands: [unknown, rename] });
  });

  it("lève INVALID_ARGUMENT pour un axe sans direction", () => {
    const flat = { partId: "s", axis: { point: vec2(0, 0), direction: vec2(0, 0) } };
    expect(() => symmetricCommand(document, move("h1", 1, 1), flat)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("garde la pièce symétrique après des déplacements quelconques (propriété)", async () => {
    // Configurations non dégénérées : une ancre hors de l'axe n'y est jamais amenée (elle
    // deviendrait sa propre partenaire) et les deux ancres de l'axe ne se confondent pas.
    const span = (min: number, max: number) => fc.double({ min, max, noNaN: true });
    const side = fc.tuple(fc.constantFrom("h1", "m0"), span(1, 50), span(-50, 50));
    const step = fc.oneof(
      side.map(([anchorId, x, y]) => move(anchorId, anchorId === "h1" ? x : -x, y)),
      fc.tuple(span(-50, 50), span(-50, -1)).map(([x, y]) => move("h0", x, y)),
      fc.tuple(span(-50, 50), span(1, 50)).map(([x, y]) => move("h2", x, y)),
    );
    await fc.assert(
      fc.property(fc.array(step, { maxLength: 8 }), (moves) => {
        let current = document;
        for (const command of moves) {
          current = applyCommand(current, symmetricCommand(current, command, SYMMETRY)).document;
        }
        expect(symmetryDefects(current)).toEqual([]);
      }),
    );
  });
});
