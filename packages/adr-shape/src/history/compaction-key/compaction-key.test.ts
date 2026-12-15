import { describe, expect, it } from "vitest";

import { EShapeCommandType } from "../../command";
import { EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis, EHandleSide } from "../../edit";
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

  it("ne fusionne jamais les insertions, suppressions et lots vides ou qui en contiennent", () => {
    const remove = { type: EShapeCommandType.REMOVE_ANCHOR, partId: "a", anchorId: "o1" } as const;
    expect(compactionKey({ type: EShapeCommandType.BATCH, commands: [] })).toBeUndefined();
    expect(compactionKey(remove)).toBeUndefined();
    expect(
      compactionKey({ type: EShapeCommandType.BATCH, commands: [move("o1", 1), remove] }),
    ).toBeUndefined();
  });

  it("fusionne deux lots qui visent les mêmes cibles dans le même ordre", () => {
    const batch = (x: number, ids: readonly string[]) => ({
      type: EShapeCommandType.BATCH,
      commands: ids.map((id) => move(id, x)),
    });
    expect(compactionKey(batch(1, ["o1", "o2"]))).toBe(compactionKey(batch(5, ["o1", "o2"])));
    expect(compactionKey(batch(1, ["o1", "o2"]))).not.toBe(compactionKey(batch(1, ["o2", "o1"])));
    expect(compactionKey(batch(1, ["o1"]))).toBeDefined();
  });

  it("vise l'identifiant imbriqué d'une cote ou d'un calque, et sa place d'insertion", () => {
    const dimension = (id: string, offset: number) => ({
      id,
      kind: EDimensionKind.EXTENT,
      partId: "a",
      axis: EAxis.X,
      offset,
      drive: EDimensionDrive.NONE,
    });
    const set = (id: string, offset: number, index?: number) => ({
      type: EShapeCommandType.SET_DIMENSION,
      dimension: dimension(id, offset),
      ...(index === undefined ? {} : { index }),
    });
    expect(compactionKey(set("d1", 1))).toBe(compactionKey(set("d1", 2)));
    expect(compactionKey(set("d1", 1))).not.toBe(compactionKey(set("d2", 1)));
    expect(compactionKey(set("d1", 1, 0))).not.toBe(compactionKey(set("d1", 1)));
    expect(
      compactionKey({ type: EShapeCommandType.SET_PART_LOCKED, partId: "a", locked: true }),
    ).toBe(JSON.stringify([EShapeCommandType.SET_PART_LOCKED, "a"]));
    expect(compactionKey({ type: EShapeCommandType.SET_PART_VOLUME, partId: "a" })).toBe(
      JSON.stringify([EShapeCommandType.SET_PART_VOLUME, "a"]),
    );
  });
});
