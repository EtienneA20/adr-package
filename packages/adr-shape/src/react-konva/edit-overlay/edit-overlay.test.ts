import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { EHandleSide } from "../../edit";
import { ESelectionKind } from "../../selection";
import { dimensionDocument, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { DEFAULT_CANVAS_THEME } from "../canvas-theme";
import { editOverlay } from "./edit-overlay";

const VIEW = { zoom: 10, offset: vec2(0, 200) };
const base = { hover: undefined, viewport: VIEW, theme: DEFAULT_CANVAS_THEME };

describe("editOverlay", () => {
  it("ne montre rien sans sélection ni survol", () => {
    expect(editOverlay(twoPartDocument(), { ...base, selection: [] })).toEqual({
      anchors: [],
      handles: [],
      segments: [],
    });
  });

  it("montre les ancres d'une pièce sélectionnée, à l'écran, avec leur état", () => {
    const overlay = editOverlay(twoPartDocument(), {
      ...base,
      selection: [{ kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o1" }],
      hover: {
        item: { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o2" },
        point: vec2(30, 10),
      },
    });
    expect(overlay.anchors).toHaveLength(8);
    expect(overlay.anchors[1]).toMatchObject({
      position: vec2(300, 200),
      selected: true,
      hovered: false,
    });
    expect(overlay.anchors[2]).toMatchObject({ selected: false, hovered: true });
    expect(overlay.handles).toEqual([]);
  });

  it("montre les poignées non nulles d'une ancre sélectionnée ou de sa poignée", () => {
    const document = dimensionDocument();
    const overlay = editOverlay(document, {
      ...base,
      selection: [
        { kind: ESelectionKind.HANDLE, partId: "c", anchorId: "c0", side: EHandleSide.OUT },
      ],
    });
    expect(overlay.anchors).toHaveLength(5);
    expect(overlay.handles.map(({ side, selected }) => [side, selected])).toEqual([
      [EHandleSide.IN, false],
      [EHandleSide.OUT, true],
    ]);
    expect(overlay.handles[0]?.from).toEqual(vec2(1050, 200));
  });

  it("surligne les segments sélectionnés et ignore les pièces verrouillées", () => {
    const document = twoPartDocument();
    const overlay = editOverlay(document, {
      ...base,
      selection: [
        { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "o0" },
        { kind: ESelectionKind.SEGMENT, partId: "a", anchorId: "z" },
        { kind: ESelectionKind.PART, partId: "b" },
      ],
    });
    expect(overlay.segments).toEqual([
      {
        key: expect.any(String) as string,
        segment: { p0: vec2(200, 200), p1: vec2(200, 200), p2: vec2(300, 200), p3: vec2(300, 200) },
      },
    ]);
    expect(overlay.anchors).toHaveLength(12);
    const locked = editOverlay(
      { ...document, parts: document.parts.map((part) => ({ ...part, locked: true })) },
      { ...base, selection: [{ kind: ESelectionKind.PART, partId: "a" }] },
    );
    expect(locked.anchors).toEqual([]);
    expect(EShapeCommandType.SET_PART_LOCKED).toBe("set-part-locked");
  });
});
