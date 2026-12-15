import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { twoPartDocument } from "../../test-utils";
import { createShapeEditorStore } from "../shape-editor-store";
import { safeExecute } from "./safe-execute";

describe("safeExecute", () => {
  it("applique la commande et renvoie vrai", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const done = safeExecute(store, {
      type: EShapeCommandType.RENAME_PART,
      partId: "a",
      name: "Base",
    });
    expect(done).toBe(true);
    expect(store.getState().editor.document.parts[0]?.name).toBe("Base");
  });

  it("annonce « Rien à faire » sans commande", () => {
    const store = createShapeEditorStore(twoPartDocument());
    expect(safeExecute(store, undefined)).toBe(false);
    expect(store.getState().announcement).toBe("Rien à faire");
  });

  it("annonce une ShapeError sans changer l'état", () => {
    const store = createShapeEditorStore(twoPartDocument());
    const before = store.getState().editor;
    const done = safeExecute(store, { type: EShapeCommandType.REMOVE_PART, partId: "z" });
    expect(done).toBe(false);
    expect(store.getState().editor).toBe(before);
    expect(store.getState().announcement).toMatch(/^Impossible : /);
  });

  it("laisse passer une erreur qui n'est pas une ShapeError", () => {
    const store = createShapeEditorStore(twoPartDocument(), {
      onDocumentChange: () => {
        throw new TypeError("panne");
      },
    });
    expect(() =>
      safeExecute(store, { type: EShapeCommandType.RENAME_PART, partId: "a", name: "B" }),
    ).toThrow(TypeError);
  });
});
