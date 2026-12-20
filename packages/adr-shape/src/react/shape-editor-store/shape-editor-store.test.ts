import { describe, expect, it, vi } from "vitest";

import { EShapeCommandType } from "../../command";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EDITOR_LOCALE_EN } from "../editor-locale";
import { EEditorPreviewKind } from "../editor-preview";
import { EEditorTool } from "../editor-tool";
import { createShapeEditorStore } from "./shape-editor-store";

const move = (x: number) =>
  ({
    type: EShapeCommandType.MOVE_ANCHOR,
    partId: "a",
    anchorId: "o0",
    position: vec2(x, 0),
  }) as const;

describe("createShapeEditorStore", () => {
  it("part d'un état initial complet, avec des options facultatives", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const state = store.getState();
    expect(state.tool).toBe(EEditorTool.SELECT);
    expect(state.selection).toEqual([]);
    expect(state.snapping).toEqual({ enabled: true, radius: 8 });
    expect(state.viewport).toEqual({ zoom: 4, offset: vec2(0, 0) });
    expect(state.editor.history.limit).toBe(100);
    expect(store.locale.canvasLabel).toBe("Éditeur de formes");
    expect(typeof store.createId()).toBe("string");
    const custom = createShapeEditorStore(twoPartDocument(), {
      historyLimit: 5,
      locale: EDITOR_LOCALE_EN,
      tool: EEditorTool.PAN,
      viewport: { zoom: 1, offset: vec2(3, 4) },
      snapping: { radius: 12 },
      createId: () => "id",
    });
    expect(custom.getState()).toMatchObject({
      tool: "pan",
      viewport: { zoom: 1 },
      snapping: { enabled: true, radius: 12 },
    });
    expect(custom.getState().editor.history.limit).toBe(5);
    expect(custom.createId()).toBe("id");
  });

  it("exécute, annule et rétablit en prévenant les abonnés et l'application", () => {
    const onDocumentChange = vi.fn();
    const store = createShapeEditorStore(twoPartDocument(), { onDocumentChange });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.execute(move(1), { label: "Déplacer" });
    expect(onDocumentChange).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
    store.undo();
    expect(store.getState().announcement).toBe("Annulé : Déplacer");
    store.redo();
    expect(store.getState().announcement).toBe("Rétabli : Déplacer");
    store.redo();
    expect(store.getState().announcement).toBe("Rien à faire");
    store.execute(move(2));
    store.undo();
    expect(store.getState().announcement).toBe("Annulé");
    store.redo();
    expect(store.getState().announcement).toBe("Rétabli");
    store.undo();
    store.undo();
    store.undo();
    expect(store.getState().announcement).toBe("Rien à faire");
    unsubscribe();
    store.announce("x");
    expect(listener).toHaveBeenCalledTimes(10);
  });

  it("lève l'erreur d'une commande impossible sans changer l'état", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const before = store.getState();
    expect(() => {
      store.execute({ type: EShapeCommandType.REMOVE_PART, partId: "z" });
    }).toThrow(expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }));
    expect(store.getState()).toBe(before);
  });

  it("nettoie la sélection de ce qui disparaît", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.setSelection([
      { kind: ESelectionKind.PART, partId: "b" },
      { kind: ESelectionKind.PART, partId: "a" },
    ]);
    expect(store.getState().announcement).toBe("2 éléments sélectionnés");
    store.execute({ type: EShapeCommandType.REMOVE_PART, partId: "b" });
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "a" }]);
  });

  it("change d'outil, de vue, d'aimantation, d'aides et d'aperçu", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const listener = vi.fn();
    store.subscribe(listener);
    store.setTool(EEditorTool.SELECT);
    store.setSelection(store.getState().selection);
    store.setGuides([]);
    expect(listener).not.toHaveBeenCalled();
    const preview = { kind: EEditorPreviewKind.MARQUEE, from: vec2(0, 0), to: vec2(1, 1) };
    store.setPreview(preview);
    store.setGuides([{ kind: "grid", from: vec2(0, 0), to: vec2(0, 0) }]);
    store.setTool(EEditorTool.PAN);
    expect(store.getState()).toMatchObject({
      tool: "pan",
      guides: [],
      announcement: "Outil : Main",
    });
    expect(store.getState().preview).toBeUndefined();
    store.setViewport({ zoom: 2, offset: vec2(1, 1) });
    store.setSnapping({ enabled: false });
    expect(store.getState().snapping).toEqual({ enabled: false, radius: 8 });
    expect(store.getState().viewport.zoom).toBe(2);
  });

  it("garde un tracé en cours le temps de faire défiler la vue", () => {
    const store = createShapeEditorStore(twoPartDocument(), { tool: EEditorTool.PEN });
    const preview = { kind: EEditorPreviewKind.PEN, from: vec2(0, 0), to: vec2(1, 1) };
    store.setPreview(preview);
    store.setTool(EEditorTool.PAN);
    store.setTool(EEditorTool.PEN);
    expect(store.getState().preview).toBe(preview);
    store.setTool(EEditorTool.SELECT);
    expect(store.getState().preview).toBeUndefined();
  });

  it("garde les réglages de la session : dessin, repères, presse-papiers, aide", () => {
    const guide = { id: "g", axis: EAxis.X, position: 4 };
    const store = createShapeEditorStore(twoPartDocument(), {
      drawing: { polygonSides: 5 },
      rulerGuides: [guide],
    });
    expect(store.getState()).toMatchObject({
      drawing: { polygonSides: 5 },
      rulerGuides: [guide],
      helpOpen: false,
    });
    store.setDrawing({ polygonSides: 8 });
    store.setRulerGuides([]);
    store.setHelpOpen(true);
    const clipboard = { parts: [], materials: [] };
    store.setClipboard(clipboard);
    expect(store.getState()).toMatchObject({
      drawing: { polygonSides: 8 },
      rulerGuides: [],
      helpOpen: true,
      clipboard,
    });
  });

  it("ouvre et ferme une calibration en attente", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.requestCalibration({ referenceId: "r", a: vec2(0, 0), b: vec2(1, 0) });
    expect(store.getState().announcement).toBe(
      "Deux points choisis : saisissez la distance réelle",
    );
    store.announce("autre");
    store.requestCalibration(undefined);
    expect(store.getState().calibration).toBeUndefined();
    expect(store.getState().announcement).toBe("autre");
  });

  it("ouvre un autre document en vidant historique, sélection et aperçus", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.execute(move(1));
    store.setSelection([{ kind: ESelectionKind.PART, partId: "a" }]);
    store.requestCalibration({ referenceId: "r", a: vec2(0, 0), b: vec2(1, 0) });
    const next = twoPartDocument();
    store.replaceDocument(next);
    expect(store.getState()).toMatchObject({ selection: [], guides: [] });
    expect(store.getState().editor.document).toBe(next);
    expect(store.getState().editor.history.past).toEqual([]);
    expect(store.getState().calibration).toBeUndefined();
  });
});
