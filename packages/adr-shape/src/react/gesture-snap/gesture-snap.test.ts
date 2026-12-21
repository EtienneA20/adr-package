import { describe, expect, it } from "vitest";

import { EAxis } from "../../edit";
import { createSnapIndex, ESnapKind } from "../../snap";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { createShapeEditorStore } from "../shape-editor-store";
import { snapGesturePoint } from "./gesture-snap";

const document = twoPartDocument();
const index = createSnapIndex(document);
const target = { point: vec2(30.3, 5.2), origin: vec2(0, 0), bypass: false };

describe("snapGesturePoint", () => {
  it("aimante au rayon converti en mm par le zoom et publie les aides", () => {
    const store = createShapeEditorStore(document, {
      viewport: { zoom: 10, offset: vec2(0, 0) },
      snapping: { kinds: [ESnapKind.ANCHOR] },
    });
    expect(snapGesturePoint(store, index, target)).toEqual(vec2(30, 5));
    expect(store.getState().guides).toHaveLength(1);
    store.setViewport({ zoom: 1, offset: vec2(0, 0) });
    expect(snapGesturePoint(store, index, { ...target, point: vec2(37, 5) })).toEqual(vec2(35, 5));
  });

  it("se pose sur les repères à portée, mais une ancre l'emporte", () => {
    const store = createShapeEditorStore(document, {
      viewport: { zoom: 10, offset: vec2(0, 0) },
      snapping: { kinds: [ESnapKind.ANCHOR] },
      rulerGuides: [
        { id: "x1", axis: EAxis.X, position: 50 },
        { id: "x2", axis: EAxis.X, position: 50.4 },
        { id: "y", axis: EAxis.Y, position: 5.4 },
      ],
    });
    const snap = (x: number, y: number) =>
      snapGesturePoint(store, index, { ...target, point: vec2(x, y) });
    expect(snap(50.3, 40)).toEqual(vec2(50.4, 40));
    expect(store.getState().guides).toHaveLength(1);
    expect(snap(60, 5)).toEqual(vec2(60, 5.4));
    expect(snap(30.3, 5.2)).toEqual(vec2(30, 5));
    expect(snap(60, 60)).toEqual(vec2(60, 60));
  });

  it("laisse le point libre avec Alt ou sans aimantation, et efface les aides", () => {
    const store = createShapeEditorStore(document, { snapping: { kinds: [ESnapKind.ANCHOR] } });
    store.setGuides([{ kind: ESnapKind.GRID, from: vec2(0, 0), to: vec2(0, 0) }]);
    expect(snapGesturePoint(store, index, { ...target, bypass: true })).toBe(target.point);
    expect(store.getState().guides).toEqual([]);
    store.setSnapping({ enabled: false });
    expect(snapGesturePoint(store, index, target)).toBe(target.point);
  });
});
