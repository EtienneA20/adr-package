import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useShapeEditor } from "./use-shape-editor";

/**
 * Store et enveloppe de rendu de test.
 *
 * @returns Le store et l'enveloppe.
 */
function setup() {
  const store = createShapeEditorStore(twoPartDocument());
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
  );
  return { store, wrapper };
}

describe("useShapeEditor", () => {
  it("ne rend à nouveau que si la valeur choisie change", () => {
    const { store, wrapper } = setup();
    const renders = vi.fn();
    const { result } = renderHook(
      () => {
        renders();
        return useShapeEditor((state) => state.viewport.zoom);
      },
      { wrapper },
    );
    expect(result.current).toBe(4);
    act(() => {
      store.announce("sans effet sur le zoom");
    });
    expect(renders).toHaveBeenCalledTimes(1);
    act(() => {
      store.setViewport({ zoom: 8, offset: vec2(0, 0) });
    });
    expect(result.current).toBe(8);
    expect(renders).toHaveBeenCalledTimes(2);
  });

  it("garde une valeur dérivée égale selon `equals`", () => {
    const { store, wrapper } = setup();
    const sameIds = (a: readonly string[], b: readonly string[]) => a.join() === b.join();
    const { result } = renderHook(
      () => useShapeEditor((state) => state.editor.document.parts.map(({ id }) => id), sameIds),
      { wrapper },
    );
    const first = result.current;
    act(() => {
      store.announce("x");
    });
    expect(result.current).toBe(first);
    expect(first).toEqual(["a", "b"]);
  });

  it("relit l'état avec un nouveau sélecteur", () => {
    const { wrapper } = setup();
    const { result, rerender } = renderHook(
      ({ key }: { key: "zoom" | "tool" }) =>
        useShapeEditor((state) => (key === "zoom" ? state.viewport.zoom : state.tool)),
      { wrapper, initialProps: { key: "zoom" as "zoom" | "tool" } },
    );
    expect(result.current).toBe(4);
    rerender({ key: "tool" });
    expect(result.current).toBe("select");
  });
});
