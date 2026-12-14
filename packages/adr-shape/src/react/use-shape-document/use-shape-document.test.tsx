import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useShapeDocument } from "./use-shape-document";

describe("useShapeDocument", () => {
  it("lit le document, applique des commandes et cherche les pièces", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useShapeDocument(), { wrapper });
    expect(result.current.findPart("a").name).toBe("Socle");
    act(() => {
      result.current.execute({ type: EShapeCommandType.RENAME_PART, partId: "a", name: "Base" });
    });
    expect(result.current.document).toBe(store.getState().editor.document);
    expect(result.current.findPart("a").name).toBe("Base");
  });
});
