import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { ESnapKind } from "../../snap";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useSnapping } from "./use-snapping";

describe("useSnapping", () => {
  it("lit et modifie les réglages, et suit les aides du geste", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useSnapping(), { wrapper });
    act(() => {
      result.current.setSettings({ enabled: false, kinds: [ESnapKind.GRID] });
    });
    expect(result.current.settings).toEqual({ enabled: false, radius: 8, kinds: ["grid"] });
    const guide = { kind: ESnapKind.GRID, from: vec2(0, 0), to: vec2(0, 0) };
    act(() => {
      store.setGuides([guide]);
    });
    expect(result.current.guides).toEqual([guide]);
  });
});
