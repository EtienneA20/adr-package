import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { EShapeErrorCode } from "../../errors";
import { createReferenceImage } from "../../reference";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { ShapeEditorProvider } from "../shape-editor-provider";
import { createShapeEditorStore } from "../shape-editor-store";
import { useReferenceImages } from "./use-reference-images";

const photo = createReferenceImage("photo.jpg", { width: 400, height: 300 }, { id: "p", scale: 1 });

describe("useReferenceImages", () => {
  it("ajoute, modifie, calibre et retire un calque", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useReferenceImages(), { wrapper });
    act(() => {
      result.current.add(photo);
      result.current.update("p", { opacity: 0.2 });
    });
    expect(result.current.references).toEqual([{ ...photo, opacity: 0.2 }]);
    act(() => {
      store.requestCalibration({ referenceId: "p", a: vec2(0, 0), b: vec2(100, 0) });
    });
    expect(result.current.calibration?.referenceId).toBe("p");
    act(() => {
      result.current.calibrate("p", vec2(0, 0), vec2(100, 0), 50);
    });
    expect(result.current.references[0]?.scale).toBeCloseTo(0.5, 12);
    expect(result.current.calibration).toBeUndefined();
    expect(store.getState().editor.history.past.at(-1)?.label).toBe("Calibrer un calque");
    act(() => {
      store.requestCalibration({ referenceId: "p", a: vec2(0, 0), b: vec2(1, 0) });
      result.current.cancelCalibration();
    });
    expect(result.current.calibration).toBeUndefined();
    act(() => {
      result.current.remove("p");
    });
    expect(result.current.references).toEqual([]);
  });

  it("lève REFERENCE_NOT_FOUND pour un calque absent", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShapeEditorProvider store={store}>{children}</ShapeEditorProvider>
    );
    const { result } = renderHook(() => useReferenceImages(), { wrapper });
    expect(() => {
      result.current.update("z", { opacity: 1 });
    }).toThrow(expect.objectContaining({ code: EShapeErrorCode.REFERENCE_NOT_FOUND }));
  });
});
