import { describe, expect, it } from "vitest";

import { EDimensionDrive, EDimensionKind } from "../../document";
import { EAxis } from "../../edit";
import { dimensionSchema } from "./dimension-schema";

const base = { id: "d", offset: -5, drive: EDimensionDrive.SCALE };

describe("dimensionSchema", () => {
  it("accepte chaque type de cote", () => {
    const at = { partId: "a", location: { anchorId: "a0", t: 0.5 } };
    const named = { partId: "b", namedPoint: "pointe" };
    for (const dimension of [
      { ...base, kind: EDimensionKind.DISTANCE, from: at, to: named, label: "Longueur" },
      { ...base, kind: EDimensionKind.DISTANCE, from: at, to: named, axis: EAxis.Y },
      { ...base, kind: EDimensionKind.EDGE_LENGTH, partId: "a", edgeRange: "bord" },
      { ...base, kind: EDimensionKind.EXTENT, partId: "a", axis: EAxis.X },
      { ...base, kind: EDimensionKind.RADIUS, at },
    ]) {
      expect(dimensionSchema.parse(dimension)).toEqual(dimension);
    }
  });

  it("refuse un type inconnu, un mode de pilotage inconnu ou un point mal désigné", () => {
    const extent = { ...base, kind: EDimensionKind.EXTENT, partId: "a", axis: EAxis.X };
    expect(dimensionSchema.safeParse({ ...extent, kind: "angle" }).success).toBe(false);
    expect(dimensionSchema.safeParse({ ...extent, drive: "solve" }).success).toBe(false);
    const radius = { ...base, kind: EDimensionKind.RADIUS, at: { partId: "a" } };
    expect(dimensionSchema.safeParse(radius).success).toBe(false);
  });
});
