import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createShapeEditorStore } from "../shape-editor-store";
import { fitDocument, panViewport, zoomCentered } from "./viewport-actions";

describe("viewport-actions", () => {
  it("ajuste la vue au document, ou à un A4 s'il est vide", () => {
    const store = createShapeEditorStore(twoPartDocument());
    fitDocument(store, { width: 300, height: 300 }, 0);
    expect(store.getState().viewport.zoom).toBeCloseTo(20, 9);
    const empty = createShapeEditorStore(createDocument());
    fitDocument(empty, { width: 297, height: 297 }, 0);
    expect(empty.getState().viewport.zoom).toBe(1);
  });

  it("fait défiler et zoome autour du centre", () => {
    const store = createShapeEditorStore(twoPartDocument(), {
      viewport: { zoom: 1, offset: vec2(0, 0) },
    });
    panViewport(store, vec2(10, 20));
    expect(store.getState().viewport.offset).toEqual(vec2(10, 20));
    zoomCentered(store, { width: 100, height: 100 }, 2);
    expect(store.getState().viewport).toEqual({ zoom: 2, offset: vec2(-30, -10) });
  });
});
