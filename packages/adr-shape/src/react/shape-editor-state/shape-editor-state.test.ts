import { describe, expectTypeOf, it } from "vitest";

import type { IEditorState } from "../../history";
import type { Selection } from "../../selection";
import type { IShapeEditorState } from "./shape-editor-state";

describe("IShapeEditorState", () => {
  it("réunit document, sélection, outil, vue et annonces", () => {
    expectTypeOf<IShapeEditorState["editor"]>().toEqualTypeOf<IEditorState>();
    expectTypeOf<IShapeEditorState["selection"]>().toEqualTypeOf<Selection>();
    expectTypeOf<IShapeEditorState["announcement"]>().toEqualTypeOf<string>();
  });
});
