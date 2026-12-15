import { describe, expect, it } from "vitest";

import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { createShapeEditorStore } from "../shape-editor-store";
import { announceAnchor, stepAnchor } from "./anchor-focus";

const partA = { kind: ESelectionKind.PART, partId: "a" } as const;

describe("announceAnchor", () => {
  it("annonce le rang et la position de l'ancre dans le document", () => {
    const store = createShapeEditorStore(twoPartDocument());
    announceAnchor(store, { partId: "a", anchorId: "o1" });
    expect(store.getState().announcement).toBe("Ancre 2 : x 30 mm, y 0 mm");
  });

  it("n'annonce rien pour une ancre absente", () => {
    const store = createShapeEditorStore(twoPartDocument());
    announceAnchor(store, { partId: "a", anchorId: "z" });
    expect(store.getState().announcement).toBe("");
  });
});

describe("stepAnchor", () => {
  it("parcourt les ancres de la pièce sélectionnée, trous compris, puis rend la main", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.setSelection([partA]);
    expect(stepAnchor(store, 1)).toBe(true);
    expect(store.getState().selection).toEqual([
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
    ]);
    expect(store.getState().announcement).toBe("Ancre 1 : x 20 mm, y 0 mm");
    expect(stepAnchor(store, -1)).toBe(false);
    store.setSelection([partA]);
    expect(stepAnchor(store, -1)).toBe(true);
    const [last] = store.getState().selection;
    expect(last?.kind).toBe(ESelectionKind.ANCHOR);
    expect(last && "anchorId" in last ? last.anchorId : "").toMatch(/^h/);
    expect(store.getState().announcement).toMatch(/^Ancre 8 : /);
    expect(stepAnchor(store, 1)).toBe(false);
  });

  it("part de la dernière ancre sélectionnée", () => {
    const store = createShapeEditorStore(twoPartDocument());
    store.setSelection([
      { kind: ESelectionKind.ANCHOR, partId: "a", anchorId: "o0" },
      { kind: ESelectionKind.ANCHOR, partId: "b", anchorId: "p1" },
    ]);
    expect(stepAnchor(store, 1)).toBe(true);
    expect(store.getState().selection).toEqual([
      { kind: ESelectionKind.ANCHOR, partId: "b", anchorId: "p2" },
    ]);
  });

  it("rend la main sans pièce unique à parcourir", () => {
    const store = createShapeEditorStore(twoPartDocument());
    expect(stepAnchor(store, 1)).toBe(false);
    store.setSelection([partA, { kind: ESelectionKind.PART, partId: "b" }]);
    expect(stepAnchor(store, 1)).toBe(false);
  });
});
