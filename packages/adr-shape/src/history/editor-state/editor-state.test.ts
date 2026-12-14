import { describe, expectTypeOf, it } from "vitest";

import type { IShapeDocument } from "../../document";
import type { IHistory } from "../history-entry";
import type { IEditorState } from "./editor-state";

describe("IEditorState", () => {
  it("associe un document et son historique", () => {
    expectTypeOf<IEditorState["document"]>().toEqualTypeOf<IShapeDocument>();
    expectTypeOf<IEditorState["history"]>().toEqualTypeOf<IHistory>();
  });
});
