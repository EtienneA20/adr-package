import { describe, expect, it } from "vitest";

import { createDocument } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { createEditorState } from "./create-editor-state";

describe("createEditorState", () => {
  it("associe le document à un historique vide", () => {
    const document = createDocument();
    const state = createEditorState(document, { limit: 5 });
    expect(state.document).toBe(document);
    expect(state.history).toEqual({ past: [], future: [], limit: 5 });
    expect(createEditorState(document).history.limit).toBe(100);
  });

  it("lève INVALID_ARGUMENT pour une limite invalide", () => {
    expect(() => createEditorState(createDocument(), { limit: 0 })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.INVALID_ARGUMENT }),
    );
  });
});
