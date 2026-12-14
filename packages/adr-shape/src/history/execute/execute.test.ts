import { describe, expect, it } from "vitest";

import { EShapeCommandType, type ShapeCommand } from "../../command";
import { findPart } from "../../document";
import { EShapeErrorCode } from "../../errors";
import { twoPartDocument } from "../../test-utils";
import { vec2 } from "../../vector";
import { closeGroup } from "../close-group";
import { createEditorState } from "../create-editor-state";
import { undo } from "../undo";
import { execute } from "./execute";

const move = (anchorId: string, x: number): ShapeCommand => ({
  type: EShapeCommandType.MOVE_ANCHOR,
  partId: "a",
  anchorId,
  position: vec2(x, 0),
});
const rename = (name: string): ShapeCommand => ({
  type: EShapeCommandType.RENAME_PART,
  partId: "a",
  name,
});

describe("execute", () => {
  const initial = createEditorState(twoPartDocument());

  it("applique la commande et ouvre une entrée avec son inverse et son libellé", () => {
    const state = execute(initial, rename("Base"), { label: "Renommer" });
    expect(findPart(state.document, "a").name).toBe("Base");
    expect(state.history.past).toEqual([
      { commands: [rename("Base")], inverses: [rename("Socle")], label: "Renommer" },
    ]);
  });

  it("ouvre une entrée par commande sans groupe", () => {
    const state = execute(execute(initial, rename("B")), rename("C"));
    expect(state.history.past).toHaveLength(2);
  });

  it("regroupe les commandes d'un même groupe ouvert, inverses dans l'ordre d'annulation", () => {
    let state = execute(initial, rename("B"), { group: "g", label: "Geste" });
    state = execute(state, move("o1", 11), { group: "g", label: "Autre" });
    expect(state.history.past).toHaveLength(1);
    const [entry] = state.history.past;
    expect(entry?.commands).toEqual([rename("B"), move("o1", 11)]);
    expect(entry?.inverses[1]).toEqual(rename("Socle"));
    expect(entry?.label).toBe("Geste");
    expect(undo(state).document).toEqual(initial.document);
  });

  it("fusionne les commandes successives de même type et même cible d'un groupe", () => {
    let state = initial;
    for (const x of [11, 12, 13]) state = execute(state, move("o1", x), { group: "glisser" });
    const [entry] = state.history.past;
    expect(entry?.commands).toEqual([move("o1", 13)]);
    expect(entry?.inverses).toHaveLength(1);
    expect(undo(state).document).toEqual(initial.document);
  });

  it("ne fusionne pas deux cibles différentes ni deux commandes jamais fusionnables", () => {
    let state = execute(initial, move("o1", 11), { group: "g" });
    state = execute(state, move("o2", 12), { group: "g" });
    const insert: ShapeCommand = {
      type: EShapeCommandType.INSERT_ANCHOR,
      partId: "a",
      location: { anchorId: "o0", t: 0.5 },
      anchorId: "n1",
    };
    state = execute(state, insert, { group: "g" });
    state = execute(
      state,
      { ...insert, location: { anchorId: "n1", t: 0.5 }, anchorId: "n2" },
      { group: "g" },
    );
    expect(state.history.past[0]?.commands).toHaveLength(4);
    expect(undo(state).document).toEqual(initial.document);
  });

  it("ouvre une nouvelle entrée pour un autre groupe ou après closeGroup", () => {
    let state = execute(initial, move("o1", 11), { group: "g" });
    state = execute(state, move("o1", 12), { group: "h" });
    expect(state.history.past.map(({ group }) => group)).toEqual([undefined, "h"]);
    state = { ...state, history: closeGroup(state.history) };
    state = execute(state, move("o1", 13), { group: "h" });
    expect(state.history.past).toHaveLength(3);
  });

  it("oublie les entrées rétablissables", () => {
    const undone = undo(execute(initial, rename("B")));
    expect(undone.history.future).toHaveLength(1);
    expect(execute(undone, rename("C")).history.future).toEqual([]);
  });

  it("ne garde que les entrées les plus récentes au-delà de la limite", () => {
    let state = createEditorState(initial.document, { limit: 2 });
    for (const name of ["B", "C", "D"]) state = execute(state, rename(name));
    expect(state.history.past.map(({ commands }) => commands[0])).toEqual([
      rename("C"),
      rename("D"),
    ]);
  });

  it("laisse l'état intact quand la commande échoue", () => {
    expect(() => execute(initial, { type: EShapeCommandType.REMOVE_PART, partId: "z" })).toThrow(
      expect.objectContaining({ code: EShapeErrorCode.PART_NOT_FOUND }),
    );
    expect(initial.history.past).toEqual([]);
  });
});
