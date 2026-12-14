import { describe, expect, it } from "vitest";

import { DEFAULT_SNAP_KINDS, ESnapKind } from "./snap-kind";

describe("ESnapKind", () => {
  it("a des valeurs stables, uniques, en kebab-case", () => {
    const values = Object.values(ESnapKind);
    expect(values).toHaveLength(6);
    expect(new Set(values).size).toBe(values.length);
    for (const value of values) expect(value).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it("met les cibles ponctuelles avant les aimantations par axe dans l'ordre par défaut", () => {
    expect(DEFAULT_SNAP_KINDS).toEqual([
      ESnapKind.ANCHOR,
      ESnapKind.NAMED_POINT,
      ESnapKind.MIDPOINT,
      ESnapKind.ALIGNMENT,
      ESnapKind.ANGLE,
      ESnapKind.GRID,
    ]);
  });
});
