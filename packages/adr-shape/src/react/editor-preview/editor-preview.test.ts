import { describe, expect, expectTypeOf, it } from "vitest";

import type { IVec2 } from "../../vector";
import {
  EEditorPreviewKind,
  type ICalibrationRequest,
  type IEditorPreview,
} from "./editor-preview";

describe("EEditorPreviewKind", () => {
  it("expose des valeurs stables", () => {
    expect(Object.values(EEditorPreviewKind)).toEqual([
      "marquee",
      "dimension",
      "calibrate",
      "shape",
      "pen",
      "measure",
    ]);
    expectTypeOf<IEditorPreview["from"]>().toEqualTypeOf<IVec2>();
    expectTypeOf<ICalibrationRequest["referenceId"]>().toEqualTypeOf<string>();
  });
});
