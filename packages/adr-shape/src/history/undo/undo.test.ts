import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { createEditorState } from "../create-editor-state";
import { execute } from "../execute";
import { undo } from "./undo";

describe("undo", () => {
  const initial = createEditorState(twoPartDocument());

  it("renvoie l'état tel quel sans entrée à annuler", () => {
    expect(undo(initial)).toBe(initial);
  });

  it("annule l'entrée la plus récente et la rend rétablissable", () => {
    const done = execute(initial, { type: EShapeCommandType.RENAME_PART, partId: "a", name: "B" });
    const undone = undo(done);
    expect(undone.document).toEqual(initial.document);
    expect(undone.history.past).toEqual([]);
    expect(undone.history.future).toEqual(done.history.past);
  });

  it("lève l'erreur d'un historique qui ne correspond pas au document", () => {
    const done = execute(initial, { type: EShapeCommandType.RENAME_PART, partId: "a", name: "B" });
    const mismatched = { ...done, document: { ...done.document, parts: [] } };
    expect(() => undo(mismatched)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
  });
});
