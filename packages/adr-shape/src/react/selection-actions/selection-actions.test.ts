import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { findPart } from "../../document";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createShapeEditorStore } from "../shape-editor-store";
import {
  deleteSelection,
  duplicateSelection,
  nudgeSelection,
  selectAllParts,
} from "./selection-actions";

const anchorO0 = { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" } as const;
const partA = { kind: ESelectionKind.PART, partId: "a" } as const;

describe("selectAllParts", () => {
  it("sélectionne les pièces non verrouillées", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.execute({ type: EShapeCommandType.SET_PART_LOCKED, partId: "b", locked: true });
    selectAllParts(store);
    expect(store.getState().selection).toEqual([partA]);
  });
});

describe("deleteSelection", () => {
  it("supprime la sélection, ou annonce qu'il n'y a rien à faire", () => {
    const store = createShapeEditorStore(twoPartDocument());
    expect(deleteSelection(store)).toBe(false);
    expect(store.getState().announcement).toBe("Rien à faire");
    store.setSelection([anchorO0]);
    expect(deleteSelection(store)).toBe(true);
    const outer = findPart(store.getState().editor.document, "a").contour.outer;
    expect(outer.anchors.map(({ id }) => id)).toEqual(["o1", "o2", "o3"]);
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Supprimer");
  });
});

describe("duplicateSelection", () => {
  it("duplique les pièces et sélectionne les copies", () => {
    const store = createShapeEditorStore(twoPartDocument(), { createId: () => "copie" });
    expect(duplicateSelection(store)).toBe(false);
    store.setSelection([partA]);
    expect(duplicateSelection(store)).toBe(true);
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "copie" }]);
  });

  it("sélectionne toutes les copies d'un lot", () => {
    let next = 0;
    const store = createShapeEditorStore(twoPartDocument(), {
      createId: () => `k${String(next++)}`,
    });
    store.setSelection([partA, { kind: ESelectionKind.PART, partId: "b" }]);
    duplicateSelection(store);
    expect(store.getState().selection.map((item) => item.partId)).toEqual(["k0", "k1"]);
  });
});

describe("nudgeSelection", () => {
  it("regroupe les appuis successifs et annonce l'ancre déplacée", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.setSelection([anchorO0]);
    nudgeSelection(store, vec2(0, 0.1));
    expect(nudgeSelection(store, vec2(0, 0.1))).toBe(true);
    const anchor = findPart(store.getState().editor.document, "a").contour.outer.anchors[0];
    expect(anchor?.position.y).toBeCloseTo(0.2, 12);
    expect(store.getState().editor.history.past).toHaveLength(1);
    expect(store.getState().announcement).toBe("Ancre 1 : x 20 mm, y 0,2 mm");
  });

  it("déplace une pièce sans annonce d'ancre, et refuse une sélection vide", () => {
    const store = createShapeEditorStore(twoPartDocument());
    expect(nudgeSelection(store, vec2(1, 0))).toBe(false);
    store.setSelection([partA]);
    expect(nudgeSelection(store, vec2(1, 0))).toBe(true);
    expect(store.getState().announcement).toBe("1 élément sélectionné");
  });
});
