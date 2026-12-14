import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { findPart } from "../../document";
import { EAnchorKind } from "../../path";
import { ESelectionKind } from "../../selection";
import { pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { EEditorTool } from "../editor-tool";
import { createPointerController } from "../pointer-controller";
import { createShapeEditorStore } from "../shape-editor-store";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

/**
 * Store et contrôleur avec un outil actif.
 *
 * @param tool - Outil.
 * @returns Le store, un clic et un glisser.
 */
function setup(tool: EEditorTool) {
  const store = createShapeEditorStore(twoPartDocument(), {
    viewport: VIEW,
    snapping: { enabled: false },
    tool,
    createId: () => "n",
  });
  const controller = createPointerController(store);
  const click = (x: number, y: number): void => {
    controller.down(pointerAt(VIEW, vec2(x, y)));
    controller.up(pointerAt(VIEW, vec2(x, y)));
  };
  const drag = (from: [number, number], to: [number, number]): void => {
    controller.down(pointerAt(VIEW, vec2(...from)));
    controller.move(pointerAt(VIEW, vec2(...to)));
    controller.up(pointerAt(VIEW, vec2(...to)));
  };
  return { store, click, drag };
}

/**
 * Ancres du contour extérieur d'une pièce.
 *
 * @param store - Store.
 * @param partId - Pièce.
 * @returns Les ancres.
 */
function anchorsOf(store: ReturnType<typeof setup>["store"], partId: string) {
  return findPart(store.getState().editor.document, partId).contour.outer.anchors;
}

describe("addAnchorGesture", () => {
  it("insère une ancre sur le segment cliqué, la sélectionne et l'annonce", () => {
    const { store, click } = setup(EEditorTool.ADD_ANCHOR);
    click(25, 0.2);
    expect(anchorsOf(store, "a").map(({ id }) => id)).toEqual(["o0", "n", "o1", "o2", "o3"]);
    expect(store.getState().selection).toEqual([
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "n" },
    ]);
    expect(store.getState().announcement).toBe("Ancre 2 : x 25 mm, y 0 mm");
    expect(store.getState().editor.history.past[0]?.label).toBe("Ajouter une ancre");
  });

  it("ne fait rien hors d'un segment, et annonce un refus", () => {
    const { store, click } = setup(EEditorTool.ADD_ANCHOR);
    click(25, 8);
    expect(store.getState().editor.history.past).toHaveLength(0);
    click(25, 0);
    click(25, 0);
    expect(store.getState().announcement).toMatch(/^Impossible : /);
  });
});

describe("deleteAnchorGesture", () => {
  it("retire l'ancre cliquée, et ne fait rien ailleurs", () => {
    const { store, click } = setup(EEditorTool.DELETE_ANCHOR);
    click(25, 8);
    click(20, 10);
    expect(anchorsOf(store, "a").map(({ id }) => id)).toEqual(["o0", "o1", "o2"]);
    expect(store.getState().editor.history.past).toHaveLength(1);
  });
});

describe("convertAnchorGesture", () => {
  it("bascule entre lisse et coin au clic", () => {
    const { store, click } = setup(EEditorTool.CONVERT_ANCHOR);
    click(20, 10);
    expect(anchorsOf(store, "a")[3]?.kind).toBe(EAnchorKind.SMOOTH);
    click(20, 10);
    expect(anchorsOf(store, "a")[3]?.kind).toBe(EAnchorKind.CORNER);
    click(25, 8);
    expect(store.getState().editor.history.past).toHaveLength(2);
  });

  it("tire des poignées symétriques en une seule entrée", () => {
    const { store, drag } = setup(EEditorTool.CONVERT_ANCHOR);
    drag([20, 10], [22, 11]);
    const anchor = anchorsOf(store, "a")[3];
    expect(anchor?.kind).toBe(EAnchorKind.SYMMETRIC);
    expect(anchor?.handleOut).toEqual(vec2(2, 1));
    expect(anchor?.handleIn).toEqual(vec2(-2, -1));
    expect(store.getState().editor.history.past).toHaveLength(1);
    expect(store.getState().editor.history.past[0]?.label).toBe("Convertir une ancre");
  });
});

describe("verrou d'ancre", () => {
  it("refuse de supprimer ou de convertir une ancre verrouillée, et l'annonce", () => {
    for (const tool of [EEditorTool.DELETE_ANCHOR, EEditorTool.CONVERT_ANCHOR]) {
      const { store, click, drag } = setup(tool);
      store.execute({
        type: EShapeCommandType.SET_ANCHOR_LOCKED,
        partId: "a",
        anchorId: "o2",
        locked: true,
      });
      const before = store.getState().editor.document;
      click(30, 10);
      drag([30, 10], [35, 15]);
      expect(store.getState().editor.document).toBe(before);
      expect(store.getState().announcement).toBe("Ancre verrouillée");
      expect(store.getState().editor.history.past).toHaveLength(1);
    }
  });
});
