import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { EShapeErrorCode } from "../../errors";
import { pointArbitrary, twoPartDocument } from "../../test-utils";
import { createEditorState } from "../create-editor-state";
import type { IEditorState } from "../editor-state";
import { execute } from "../execute";
import { canRedo } from "../history-status";
import { undo } from "../undo";
import { redo } from "./redo";

const rename = (name: string): ShapeCommand => ({
  type: EShapeCommandType.RENAME_PART,
  partId: "a",
  name,
});

/** Action sur l'éditeur : commande (avec ou sans groupe), annulation ou rétablissement. */
const actionArbitrary = fc.oneof(
  fc.record({
    anchor: fc.constantFrom("o0", "o1", "o2", "h0"),
    position: pointArbitrary(50),
    group: fc.option(fc.constantFrom("g", "h"), { nil: undefined }),
  }),
  fc.constantFrom("undo" as const, "redo" as const),
);

describe("redo", () => {
  const initial = createEditorState(twoPartDocument());

  it("renvoie l'état tel quel sans entrée à rétablir", () => {
    expect(redo(initial)).toBe(initial);
  });

  it("rejoue la dernière entrée annulée et ferme le groupe ouvert", () => {
    let state = execute(initial, rename("B"), { group: "g" });
    state = execute(state, rename("C"), { group: "h" });
    const undone = undo(state);
    expect(undone.history.past[0]?.group).toBeUndefined();
    const redone = redo(undone);
    expect(redone).toEqual(state);
    const reopened = redo(undo(execute(undo(state), rename("D"), { group: "k" })));
    expect(reopened.history.past.map(({ group }) => group)).toEqual([undefined, "k"]);
  });

  it("lève l'erreur d'un historique qui ne correspond pas au document", () => {
    const undone = undo(execute(initial, rename("B")));
    const mismatched = { ...undone, document: { ...undone.document, parts: [] } };
    expect(() => redo(mismatched)).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
  });

  it("undo puis redo rend le même état ; redo est impossible après une commande (propriété)", async () => {
    await fc.assert(
      fc.property(fc.array(actionArbitrary, { maxLength: 12 }), (actions) => {
        let state: IEditorState = initial;
        const redoableAfterCommand: boolean[] = [];
        for (const action of actions) {
          if (action === "undo") state = undo(state);
          else if (action === "redo") state = redo(state);
          else {
            const { anchor, position, group } = action;
            state = execute(
              state,
              { type: EShapeCommandType.MOVE_ANCHOR, partId: "a", anchorId: anchor, position },
              { group },
            );
            redoableAfterCommand.push(canRedo(state.history));
          }
          const roundTrip = state.history.past.length > 0 ? redo(undo(state)) : state;
          expect(roundTrip).toEqual(state);
        }
        expect(redoableAfterCommand).not.toContain(true);
      }),
      { numRuns: 60 },
    );
  });
});
