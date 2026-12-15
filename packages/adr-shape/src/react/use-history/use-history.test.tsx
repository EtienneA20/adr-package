import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useHistory } from "./use-history";

describe("useHistory", () => {
  it("suit l'état d'annulation et les libellés des entrées", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useHistory(), { wrapper });
    expect(result.current).toMatchObject({ canUndo: false, canRedo: false });
    expect(result.current.undoLabel).toBeUndefined();
    act(() => {
      store.execute(
        { type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" },
        { label: "Renommer" },
      );
    });
    expect(result.current).toMatchObject({ canUndo: true, undoLabel: "Renommer" });
    act(() => {
      result.current.undo();
    });
    expect(result.current).toMatchObject({ canUndo: false, canRedo: true, redoLabel: "Renommer" });
    act(() => {
      result.current.redo();
    });
    expect(result.current.canRedo).toBe(false);
  });
});
