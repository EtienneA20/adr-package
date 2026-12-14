import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useShapeEditorStore } from "./use-shape-editor-store";

describe("useShapeEditorStore", () => {
  it("renvoie le store du fournisseur", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    expect(renderHook(() => useShapeEditorStore(), { wrapper }).result.current).toBe(store);
  });

  it("lève INVALID_ARGUMENT hors d'un fournisseur", () => {
    expect(() => renderHook(() => useShapeEditorStore())).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
