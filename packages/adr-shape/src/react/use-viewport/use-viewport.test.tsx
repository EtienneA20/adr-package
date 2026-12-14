import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useViewport } from "./use-viewport";

/**
 * Rend `useViewport` sous un store.
 *
 * @param document - Document de l'éditeur.
 * @returns Le résultat du rendu.
 */
function renderViewport(document = twoPartDocument()) {
  const store = createShapeEditorStore(document, { viewport: { zoom: 2, offset: vec2(10, 100) } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
  );
  return renderHook(() => useViewport(), { wrapper });
}

describe("useViewport", () => {
  it("convertit entre l'écran et le document dans la vue courante", () => {
    const { result } = renderViewport();
    expect(result.current.worldToScreen(vec2(5, 5))).toEqual(vec2(20, 90));
    expect(result.current.screenToWorld(vec2(20, 90))).toEqual(vec2(5, 5));
  });

  it("zoome autour d'un point, fait défiler et remplace la vue", () => {
    const { result } = renderViewport();
    act(() => {
      result.current.zoomAt(vec2(10, 100), 2);
    });
    expect(result.current.viewport).toEqual({ zoom: 4, offset: vec2(10, 100) });
    act(() => {
      result.current.panBy(vec2(5, -5));
    });
    expect(result.current.viewport.offset).toEqual(vec2(15, 95));
    act(() => {
      result.current.setViewport({ zoom: 1, offset: vec2(0, 0) });
    });
    expect(result.current.viewport.zoom).toBe(1);
  });

  it("ajuste la vue au document, ou à un A4 pour un document vide", () => {
    const { result } = renderViewport();
    act(() => {
      result.current.fitToDocument({ width: 400, height: 400 }, 0);
    });
    // Pièces de x 20 à 35, y 0 à 10 : 15 mm sur 400 px.
    expect(result.current.viewport.zoom).toBeCloseTo(400 / 15, 9);
    const empty = renderViewport(createDocument());
    act(() => {
      empty.result.current.fitToDocument({ width: 297, height: 297 }, 0);
    });
    expect(empty.result.current.viewport.zoom).toBe(1);
  });
});
