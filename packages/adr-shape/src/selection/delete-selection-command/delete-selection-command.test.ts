import { describe, expect, it } from "vitest";

import { applyCommand, EShapeCommandType } from "../../command";
import { createDocument, findPart } from "../../document";
import { EHandleSide } from "../../edit";
import { dimensionDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ESelectionKind } from "../selection-kind";
import type { Selection } from "../selection-model";
import { deleteSelectionCommand } from "./delete-selection-command";

const document = dimensionDocument();
const handle = (anchorId: string, side: EHandleSide) =>
  ({ kind: ESelectionKind.HANDLE, partId: "c", anchorId, side }) as const;

describe("deleteSelectionCommand", () => {
  it("retire une pièce sans retirer ses ancres en plus", () => {
    const selection: Selection = [
      { kind: ESelectionKind.PART, partId: "a" },
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
    ];
    expect(deleteSelectionCommand(document, selection)).toEqual({
      type: EShapeCommandType.REMOVE_PART,
      partId: "a",
    });
  });

  it("rentre les poignées, puis retire les ancres, en ignorant les segments", () => {
    const selection: Selection = [
      { kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "c1" },
      handle("c1", EHandleSide.IN),
      handle("c2", EHandleSide.OUT),
      handle("c2", EHandleSide.OUT),
      { kind: ESelectionKind.SEGMENT, partId: "c", anchorId: "c0" },
    ];
    const command = deleteSelectionCommand(document, selection);
    expect(command).toEqual({
      type: EShapeCommandType.BATCH,
      commands: [
        {
          type: EShapeCommandType.SET_HANDLE,
          partId: "c",
          anchorId: "c2",
          side: "out",
          handle: vec2(0, 0),
        },
        { type: EShapeCommandType.REMOVE_ANCHOR, partId: "c", anchorId: "c1" },
      ],
    });
    const next = applyCommand(document, command!);
    expect(findPart(next.document, "c").contour.outer.anchors).toHaveLength(4);
  });

  it("ne renvoie rien sans élément supprimable", () => {
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => ({ ...part, locked: true })),
    });
    const selection: Selection = [
      { kind: ESelectionKind.PART, partId: "a" },
      { kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "c1" },
    ];
    expect(deleteSelectionCommand(locked, selection)).toBeUndefined();
    expect(
      deleteSelectionCommand(document, [
        { kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "z" },
      ]),
    ).toBeUndefined();
    expect(deleteSelectionCommand(document, [])).toBeUndefined();
  });

  it("ne supprime ni une ancre verrouillée ni ses poignées", () => {
    const locked = applyCommand(document, {
      type: EShapeCommandType.SET_ANCHOR_LOCKED,
      partId: "c",
      anchorId: "c1",
      locked: true,
    }).document;
    const selection: Selection = [
      { kind: ESelectionKind.ANCHOR, partId: "c", anchorId: "c1" },
      handle("c1", EHandleSide.IN),
    ];
    expect(deleteSelectionCommand(locked, selection)).toBeUndefined();
  });
});
