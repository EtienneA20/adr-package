import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { findPart } from "../../document";
import { ESelectionKind } from "../../selection";
import { ESnapKind } from "../../snap";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { createShapeEditorStore } from "../shape-editor-store";
import { EShortcutAction } from "../shortcut-action";
import { type IShortcutContext, runShortcut } from "./run-shortcut";

const context: IShortcutContext = { size: { width: 200, height: 100 }, shift: false, alt: false };
const anchorO0 = { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" } as const;

/**
 * Store de test, vue au zoom 1.
 *
 * @returns Le store.
 */
function setup() {
  return createShapeEditorStore(twoPartDocument(), { viewport: { zoom: 1, offset: vec2(0, 0) } });
}

describe("runShortcut", () => {
  it("annule et rétablit", () => {
    const store = setup();
    store.execute({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" });
    expect(runShortcut(store, EShortcutAction.UNDO, context)).toBe(true);
    expect(store.getState().editor.history.past).toHaveLength(0);
    expect(runShortcut(store, EShortcutAction.REDO, context)).toBe(true);
    expect(store.getState().editor.history.past).toHaveLength(1);
  });

  it("sélectionne tout, duplique et supprime", () => {
    const store = setup();
    expect(runShortcut(store, EShortcutAction.SELECT_ALL, context)).toBe(true);
    expect(store.getState().selection).toHaveLength(2);
    expect(runShortcut(store, EShortcutAction.DUPLICATE, context)).toBe(true);
    expect(store.getState().editor.document.parts).toHaveLength(4);
    expect(runShortcut(store, EShortcutAction.DELETE, context)).toBe(true);
    expect(store.getState().editor.document.parts).toHaveLength(2);
  });

  it("change d'outil", () => {
    const store = setup();
    const tools = {
      [EShortcutAction.TOOL_ADD_ANCHOR]: EEditorTool.ADD_ANCHOR,
      [EShortcutAction.TOOL_DELETE_ANCHOR]: EEditorTool.DELETE_ANCHOR,
      [EShortcutAction.TOOL_CONVERT_ANCHOR]: EEditorTool.CONVERT_ANCHOR,
      [EShortcutAction.TOOL_PAN]: EEditorTool.PAN,
      [EShortcutAction.TOOL_DIMENSION]: EEditorTool.DIMENSION,
      [EShortcutAction.TOOL_CALIBRATE]: EEditorTool.CALIBRATE,
      [EShortcutAction.TOOL_SELECT]: EEditorTool.SELECT,
    };
    for (const [action, tool] of Object.entries(tools)) {
      expect(runShortcut(store, action as EShortcutAction, context)).toBe(true);
      expect(store.getState().tool).toBe(tool);
    }
  });

  it("Échap abandonne le geste, puis vide la sélection, puis rend la main", () => {
    const store = setup();
    store.setSelection([anchorO0]);
    store.setPreview({ kind: EEditorPreviewKind.MARQUEE, from: vec2(0, 0), to: vec2(1, 1) });
    store.setGuides([{ kind: ESnapKind.GRID, from: vec2(0, 0), to: vec2(0, 0) }]);
    expect(runShortcut(store, EShortcutAction.CANCEL, context)).toBe(true);
    expect(store.getState()).toMatchObject({ preview: undefined, guides: [] });
    expect(store.getState().selection).toHaveLength(1);
    store.requestCalibration({ referenceId: "r", a: vec2(0, 0), b: vec2(1, 0) });
    expect(runShortcut(store, EShortcutAction.CANCEL, context)).toBe(true);
    expect(store.getState().calibration).toBeUndefined();
    expect(runShortcut(store, EShortcutAction.CANCEL, context)).toBe(true);
    expect(store.getState().selection).toEqual([]);
    expect(runShortcut(store, EShortcutAction.CANCEL, context)).toBe(false);
  });

  it("zoome autour du centre et ajuste la vue si la zone a une taille", () => {
    const store = setup();
    runShortcut(store, EShortcutAction.ZOOM_IN, context);
    expect(store.getState().viewport.zoom).toBe(1.25);
    runShortcut(store, EShortcutAction.ZOOM_OUT, context);
    expect(store.getState().viewport.zoom).toBeCloseTo(1, 12);
    const empty = { ...context, size: { width: 0, height: 0 } };
    expect(runShortcut(store, EShortcutAction.ZOOM_FIT, empty)).toBe(false);
    expect(runShortcut(store, EShortcutAction.ZOOM_FIT, context)).toBe(true);
    // 15 mm de large dans 200 − 2 × 24 px, 10 mm de haut dans 100 − 2 × 24 px.
    expect(store.getState().viewport.zoom).toBeCloseTo(5.2, 12);
    const small = { ...context, size: { width: 40, height: 40 } };
    runShortcut(store, EShortcutAction.ZOOM_FIT, small);
    expect(store.getState().viewport.zoom).toBeCloseTo(20 / 15, 12);
  });

  it("déplace la sélection au pas choisi par Maj et Alt", () => {
    const store = setup();
    store.setSelection([anchorO0]);
    const position = () =>
      findPart(store.getState().editor.document, "a").contour.outer.anchors[0]?.position;
    runShortcut(store, EShortcutAction.NUDGE_UP, context);
    runShortcut(store, EShortcutAction.NUDGE_RIGHT, { ...context, shift: true });
    runShortcut(store, EShortcutAction.NUDGE_DOWN, { ...context, alt: true });
    runShortcut(store, EShortcutAction.NUDGE_LEFT, context);
    expect(position()?.x).toBeCloseTo(0.9, 12);
    expect(position()?.y).toBeCloseTo(-9.9, 12);
  });

  it("parcourt les ancres avec Tab et Maj+Tab", () => {
    const store = setup();
    store.setSelection([anchorO0]);
    expect(runShortcut(store, EShortcutAction.NEXT_ANCHOR, context)).toBe(true);
    expect(store.getState().selection[0]).toMatchObject({ anchorId: "o1" });
    expect(runShortcut(store, EShortcutAction.PREVIOUS_ANCHOR, context)).toBe(true);
    expect(runShortcut(store, EShortcutAction.PREVIOUS_ANCHOR, context)).toBe(false);
  });
});
