import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { twoPartDocument } from "../../test-utils";
import { EEditorTool } from "../editor-tool";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useTool } from "./use-tool";

describe("useTool", () => {
  it("lit et change l'outil actif", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useTool(), { wrapper });
    expect(result.current.tool).toBe(EEditorTool.SELECT);
    act(() => {
      result.current.setTool(EEditorTool.DIMENSION);
    });
    expect(result.current.tool).toBe(EEditorTool.DIMENSION);
    expect(store.getState().announcement).toBe("Outil : Cote");
  });
});
