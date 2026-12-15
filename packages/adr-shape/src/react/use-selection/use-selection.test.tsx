import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { ESelectionKind } from "../../selection";
import { twoPartDocument } from "../../test-utils";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useSelection } from "./use-selection";

const a = { kind: ESelectionKind.PART, partId: "a" } as const;
const b = { kind: ESelectionKind.PART, partId: "b" } as const;

describe("useSelection", () => {
  it("sélectionne seul, ajoute, retire, vide et sélectionne tout", () => {
    const document = twoPartDocument();
    const locked = createDocument({
      ...document,
      parts: document.parts.map((part) => (part.id === "b" ? { ...part, locked: true } : part)),
    });
    const store = createShapeEditorStore(locked);
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useSelection(), { wrapper });
    act(() => {
      result.current.select(a);
    });
    expect(result.current.selection).toEqual([a]);
    act(() => {
      result.current.select(b, { additive: true });
    });
    expect(result.current.selection).toEqual([a, b]);
    act(() => {
      result.current.select(a, { additive: true });
    });
    expect(result.current.selection).toEqual([b]);
    act(() => {
      result.current.clear();
    });
    expect(result.current.selection).toEqual([]);
    act(() => {
      result.current.selectAll();
    });
    expect(result.current.selection).toEqual([a]);
    act(() => {
      result.current.setSelection([b]);
    });
    expect(store.getState().selection).toEqual([b]);
  });
});
