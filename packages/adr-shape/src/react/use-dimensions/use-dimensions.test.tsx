import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis } from "../../edit";
import { EShapeErrorCode } from "../../errors";
import { dimensionDocument } from "../../test-utils";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useDimensions } from "./use-dimensions";

/**
 * Rend `useDimensions` sous un store.
 *
 * @returns Le store et le résultat du rendu.
 */
function setup() {
  const store = createShapeEditorStore(dimensionDocument());
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
  );
  return { store, ...renderHook(() => useDimensions(), { wrapper }) };
}

describe("useDimensions", () => {
  it("lit la valeur et le texte des cotes", () => {
    const { result } = setup();
    expect(result.current.dimensions).toHaveLength(6);
    expect(result.current.valueOf("largeur")).toBeCloseTo(10, 9);
    expect(result.current.textOf("rayon")).toBe("R 5 mm");
  });

  it("saisit la valeur d'une cote pilotante, annoncée, en une entrée d'historique", () => {
    const { result, store } = setup();
    act(() => {
      result.current.setValue("largeur", 12.5);
    });
    expect(result.current.valueOf("largeur")).toBeCloseTo(12.5, 9);
    expect(store.getState().announcement).toBe("Cote : 12,5 mm");
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Modifier une cote");
    expect(() => {
      result.current.setValue("rayon", 3);
    }).toThrow(expect.objectContaining({ code: EShapeErrorCode.NOT_DRIVABLE }));
  });

  it("ajoute et retire des cotes", () => {
    const { result } = setup();
    act(() => {
      result.current.add({
        id: "hauteur",
        kind: EDimensionKind.EXTENT,
        partId: "a",
        axis: EAxis.Y,
        offset: 3,
        drive: EDimensionDrive.NONE,
      });
    });
    expect(result.current.valueOf("hauteur")).toBeCloseTo(10, 9);
    act(() => {
      result.current.remove("hauteur");
    });
    expect(result.current.dimensions.map(({ id }) => id)).not.toContain("hauteur");
  });
});
