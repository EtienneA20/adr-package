import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { createEditorState, execute, undo } from "../../history";
import { twoPartDocument } from "../../test-utils";
import { historySchema } from "./history-schema";

describe("historySchema", () => {
  it("accepte un historique produit par execute et undo, relu de JSON", () => {
    let state = createEditorState(twoPartDocument(), { limit: 10 });
    state = execute(
      state,
      { type: EShapeCommandType.RENAME_PART, partId: "a", name: "B" },
      {
        group: "g",
        label: "Renommer",
      },
    );
    state = undo(execute(state, { type: EShapeCommandType.RENAME_PART, partId: "a", name: "C" }));
    const raw: unknown = JSON.parse(JSON.stringify(state.history));
    expect(historySchema.parse(raw)).toEqual(state.history);
  });

  it("refuse une limite invalide ou une commande inconnue", () => {
    expect(historySchema.safeParse({ past: [], future: [], limit: 0 }).success).toBe(false);
    const entry = { commands: [{ type: "explode" }], inverses: [] };
    expect(historySchema.safeParse({ past: [entry], future: [], limit: 5 }).success).toBe(false);
  });
});
