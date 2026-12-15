import { describe, expect, it } from "vitest";

import { EAxis } from "../../edit";
import {
  dimensionPartIds,
  EDimensionDrive,
  EDimensionKind,
  type IDimensionBase,
} from "./dimension-model";

const base: IDimensionBase = { id: "d", offset: 4, drive: EDimensionDrive.NONE };

describe("EDimensionKind et EDimensionDrive", () => {
  it("ont des valeurs stables, uniques, en kebab-case", () => {
    for (const enumeration of [EDimensionKind, EDimensionDrive]) {
      const values = Object.values(enumeration);
      expect(new Set(values).size).toBe(values.length);
      for (const value of values) expect(value).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
    expect(Object.values(EDimensionKind)).toHaveLength(4);
    expect(Object.values(EDimensionDrive)).toHaveLength(3);
  });
});

describe("dimensionPartIds", () => {
  it("donne les pièces des deux extrémités d'une distance, sans doublon", () => {
    const distance = { ...base, kind: EDimensionKind.DISTANCE } as const;
    const a = { partId: "a", namedPoint: "x" };
    expect(
      dimensionPartIds({ ...distance, from: a, to: { partId: "b", namedPoint: "y" } }),
    ).toEqual(["a", "b"]);
    expect(
      dimensionPartIds({ ...distance, from: a, to: { partId: "a", namedPoint: "y" } }),
    ).toEqual(["a"]);
  });

  it("donne la pièce d'un rayon, d'une plage et d'un encombrement", () => {
    const at = { partId: "r", location: { anchorId: "a0", t: 0.5 } };
    expect(dimensionPartIds({ ...base, kind: EDimensionKind.RADIUS, at })).toEqual(["r"]);
    expect(
      dimensionPartIds({
        ...base,
        kind: EDimensionKind.EDGE_LENGTH,
        partId: "e",
        edgeRange: "bord",
      }),
    ).toEqual(["e"]);
    expect(
      dimensionPartIds({ ...base, kind: EDimensionKind.EXTENT, partId: "x", axis: EAxis.Y }),
    ).toEqual(["x"]);
  });
});
