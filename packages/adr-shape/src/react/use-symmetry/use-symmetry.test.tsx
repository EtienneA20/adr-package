import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { findPart } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useSymmetry } from "./use-symmetry";

const SYMMETRY = { partId: "a", axis: { point: vec2(5, 0), direction: vec2(0, 1) } };
const MOVE = {
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: "a",
  anchorId: "o1",
  position: vec2(12, 0),
} as const;

describe("useSymmetry", () => {
  it("active l'axe : une ancre déplacée entraîne sa partenaire, en une entrée", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useSymmetry(), { wrapper });
    expect(result.current.symmetry).toBeUndefined();
    act(() => {
      result.current.setSymmetry(SYMMETRY);
    });
    expect(result.current.symmetry).toEqual(SYMMETRY);
    act(() => {
      store.execute(MOVE);
    });
    const [o0, o1] = findPart(store.getState().editor.document, "a").contour.outer.anchors;
    expect([o0?.position, o1?.position]).toEqual([vec2(-2, 0), vec2(12, 0)]);
    expect(store.getState().editor.history.past).toHaveLength(1);
  });

  it("coupe l'axe avec undefined, et part de l'axe donné au store", () => {
    const store = createShapeEditorStore(twoPartDocument(), { symmetry: SYMMETRY });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useSymmetry(), { wrapper });
    expect(result.current.symmetry).toEqual(SYMMETRY);
    act(() => {
      result.current.setSymmetry(undefined);
    });
    act(() => {
      store.execute(MOVE);
    });
    const [o0] = findPart(store.getState().editor.document, "a").contour.outer.anchors;
    expect(o0?.position).toEqual(vec2(0, 0));
  });
});
