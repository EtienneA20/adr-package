import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { createDocument, findPart, freePlacement, type IShapeDocument } from "../../document";
import { EHandleSide } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";
import { moveSelectionCommand } from "./move-selection-command";

const document = dimensionDocument();
const anchor = (partId: string, anchorId: string) =>
  ({ kind: ESelectionKind.ANCHOR, partId, anchorId }) as const;

/**
 * Document de test dont une pièce est modifiée.
 *
 * @param partId - Pièce.
 * @param change - Champs remplacés.
 * @returns Le document.
 */
function withPart(partId: string, change: object): IShapeDocument {
  return createDocument({
    ...document,
    parts: document.parts.map((part) => (part.id === partId ? { ...part, ...change } : part)),
  });
}

describe("moveSelectionCommand", () => {
  it("translate une pièce libre entière, sans déplacer ses ancres en plus", () => {
    const selection: Selection = [{ kind: ESelectionKind.PART, partId: "a" }, anchor("a", "o0")];
    expect(moveSelectionCommand(document, selection, vec2(1, 2))).toEqual({
      type: EShapeCommandType.SET_PLACEMENT,
      partId: "a",
      placement: freePlacement(vec2(21, 2)),
    });
  });

  it("ne déplace pas seule une pièce ancrée", () => {
    const selection: Selection = [{ kind: ESelectionKind.PART, partId: "b" }];
    expect(moveSelectionCommand(document, selection, vec2(1, 0))).toBeUndefined();
  });

  it("déplace ancres et extrémités de segments une seule fois, dans le repère de la pièce", () => {
    const rotated = withPart("a", { placement: freePlacement(vec2(20, 0), Math.PI / 2) });
    const selection: Selection = [
      anchor("a", "o0"),
      { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o3" },
    ];
    const command = moveSelectionCommand(rotated, selection, vec2(1, 0));
    expect(command?.type).toBe(EShapeCommandType.BATCH);
    const moved = applyCommand(rotated, command!).document;
    const anchors = findPart(moved, "a").contour.outer.anchors;
    expect(anchors[0]?.position.x).toBeCloseTo(0, 12);
    expect(anchors[0]?.position.y).toBeCloseTo(-1, 12);
    expect(anchors[3]?.position.y).toBeCloseTo(9, 12);
    expect(anchors[1]?.position).toEqual(vec2(10, 0));
  });

  it("déplace une poignée seule, mais pas celle d'une ancre déjà déplacée", () => {
    const c0 = findPart(document, "c").contour.outer.anchors[0];
    const handle = {
      kind: ESelectionKind.HANDLE,
      partId: "c",
      anchorId: "c0",
      side: EHandleSide.OUT,
    } as const;
    expect(moveSelectionCommand(document, [handle], vec2(0, 1))).toEqual({
      type: EShapeCommandType.SET_HANDLE,
      partId: "c",
      anchorId: "c0",
      side: EHandleSide.OUT,
      handle: vec2(0, (c0?.handleOut.y ?? 0) + 1),
    });
    const both = moveSelectionCommand(document, [handle, anchor("c", "c0")], vec2(0, 1));
    expect(both?.type).toBe(EShapeCommandType.MOVE_ANCHOR);
    const inside = moveSelectionCommand(
      document,
      [handle, { ...handle, side: EHandleSide.IN }],
      vec2(0, 1),
    );
    expect(inside?.type).toBe(EShapeCommandType.BATCH);
  });

  it("ignore les pièces verrouillées et les éléments disparus", () => {
    const locked = withPart("a", { locked: true });
    const selection: Selection = [
      { kind: ESelectionKind.PART, partId: "a" },
      anchor("a", "o1"),
      anchor("z", "o1"),
      anchor("c", "z"),
    ];
    expect(moveSelectionCommand(locked, selection, vec2(1, 0))).toBeUndefined();
  });

  it("lève INVALID_ARGUMENT pour un déplacement non fini", () => {
    expect(() => moveSelectionCommand(document, [], vec2(Number.NaN, 0))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
    expect(() => moveSelectionCommand(document, [], vec2(0, Infinity))).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });

  it("ne déplace ni une ancre verrouillée ni ses poignées, même au bout d'un segment", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "a",
      anchorId: "o0",
      locked: true,
    }).document;
    const selection: Selection = [
      anchor("a", "o0"),
      { kind: ESelectionKind.HANDLE, partId: "a", anchorId: "o0", side: EHandleSide.OUT },
      { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o0" },
    ];
    const command = moveSelectionCommand(locked, selection, vec2(1, 0));
    expect(command).toMatchObject({ type: EShapeCommandType.MOVE_ANCHOR, anchorId: "o1" });
  });
});
