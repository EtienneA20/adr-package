import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { EHandleSide } from "../../edit";
import { vec2 } from "../../vector";
import { compactionKey } from "./compaction-key";

describe("compactionKey", () => {
  const move = (anchorId: string, x: number) => ({
    type: EShapeCommandType.MOVE_ANCHOR,
    partId: "a",
    anchorId,
    position: vec2(x, 0),
  });

  it("donne la même clé à deux commandes de même type et même cible", () => {
    expect(compactionKey(move("o1", 1))).toBe(compactionKey(move("o1", 2)));
    expect(compactionKey(move("o1", 1))).not.toBe(compactionKey(move("o2", 1)));
  });

  it("distingue les deux poignées d'une ancre", () => {
    const handle = (side: EHandleSide) => ({
      type: EShapeCommandType.SET_HANDLE,
      partId: "a",
      anchorId: "o1",
      side,
      handle: vec2(1, 0),
    });
    expect(compactionKey(handle(EHandleSide.IN))).not.toBe(compactionKey(handle(EHandleSide.OUT)));
  });

  it("donne une clé sans cible aux réglages du document", () => {
    expect(
      compactionKey({ type: EShapeCommandType.SET_GRID, grid: { spacing: 1, subdivisions: 1 } }),
    ).toBe(JSON.stringify([EShapeCommandType.SET_GRID]));
  });

  it("ne fusionne jamais les insertions, suppressions et lots", () => {
    expect(compactionKey({ type: EShapeCommandType.BATCH, commands: [] })).toBeUndefined();
    expect(
      compactionKey({ type: EShapeCommandType.REMOVE_ANCHOR, partId: "a", anchorId: "o1" }),
    ).toBeUndefined();
  });
});
