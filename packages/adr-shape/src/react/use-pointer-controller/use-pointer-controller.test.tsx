import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { ESelectionKind } from "../../selection";
import { pointerAt, twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { usePointerController } from "./use-pointer-controller";

const VIEW = { zoom: 10, offset: vec2(0, 200) };

describe("usePointerController", () => {
  it("transmet les gestes au store et expose l'élément survolé", () => {
    const store = createShapeEditorStore(twoPartDocument(), { viewport: VIEW });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result, rerender } = renderHook(
      ({ hitRadius }: { hitRadius: number }) => usePointerController({ hitRadius }),
      { wrapper, initialProps: { hitRadius: 8 } },
    );
    expect(result.current.hover).toBeUndefined();
    act(() => {
      result.current.move(pointerAt(VIEW, vec2(20, 10), { pointerId: 4 }));
    });
    expect(result.current.hover?.item).toEqual({
      kind: ESelectionKind.ANCHOR,
      partId: "a",
      anchorId: "o3",
    });
    const before = result.current.down;
    rerender({ hitRadius: 8 });
    expect(result.current.down).toBe(before);
    act(() => {
      result.current.down(pointerAt(VIEW, vec2(22, 8)));
      result.current.up(pointerAt(VIEW, vec2(22, 8)));
      result.current.cancel();
    });
    expect(store.getState().selection).toEqual([{ kind: ESelectionKind.PART, partId: "a" }]);
  });

  it("utilise le rayon par défaut", () => {
    const store = createShapeEditorStore(twoPartDocument(), { viewport: VIEW });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => usePointerController(), { wrapper });
    act(() => {
      result.current.move(pointerAt(VIEW, vec2(21, 10), { pointerId: 4 }));
    });
    expect(result.current.hover?.item.kind).toBe(ESelectionKind.SEGMENT);
  });
});
